"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei"
import * as THREE from "three"
import { Body } from "astronomy-engine"
import { CalendarDays, ListTree, Pause, Play, RotateCcw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CameraControls, type OrbitControlsHandle } from "@/components/camera-controls"
import { StarPoints } from "@/components/sky/star-points"
import { Orbit, Planet, Sun } from "./bodies"
import { BODIES, distanceAU, heliocentricEcliptic, sceneDistance, toScene, type BodyId, type ScaleMode } from "@/lib/solar-system"
import { AU_KM, formatDuration, formatNumber, lightTravelSeconds } from "@/lib/units"
import { ZOOM_DISTANCE, type Tour } from "@/lib/tours"
import { StarsFileSchema } from "@/lib/data-schemas"
import { useData } from "@/hooks/use-data"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

type Target = BodyId | "soleil"
const DAY = 86_400_000
const MIN_DATE = Date.UTC(1900, 0, 1)
const MAX_DATE = Date.UTC(2100, 11, 31)
const SPEEDS = [
  { id: "jour", label: "1 jour / s", days: 1 },
  { id: "mois", label: "1 mois / s", days: 30.44 },
  { id: "an", label: "1 an / s", days: 365.25 },
] as const

const OBLIQUITY_J2000 = (23.4392911 * Math.PI) / 180 // obliquité de l'écliptique (UAI)

function startOfTodayUtc() {
  const d = new Date()
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12)
}

const dateFmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" })
const toInputValue = (t: number) => new Date(t).toISOString().slice(0, 10)

function TimeDriver({ timeRef, playing, speed }: { timeRef: React.MutableRefObject<number>; playing: boolean; speed: number }) {
  useFrame((_, delta) => {
    if (!playing) return
    timeRef.current = Math.min(MAX_DATE, Math.max(MIN_DATE, timeRef.current + Math.min(delta, 0.1) * speed * DAY))
  })
  return null
}

/** Fait suivre la cible choisie par la caméra et applique les zooms demandés par les visites guidées. */
function FocusController({
  target,
  timeRef,
  mode,
  controlsRef,
  zoomRequest,
}: {
  target: Target | null
  timeRef: React.MutableRefObject<number>
  mode: ScaleMode
  controlsRef: React.RefObject<OrbitControlsHandle | null>
  zoomRequest: { distance: number; nonce: number } | null
}) {
  const { camera } = useThree()
  const lastZoom = useRef(0)
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const controls = controlsRef.current
    if (!controls) return
    let goal: [number, number, number] = [0, 0, 0]
    if (target && target !== "soleil") {
      const info = BODIES.find((b) => b.id === target)!
      goal = toScene(heliocentricEcliptic(info.body, new Date(timeRef.current)), mode)
    }
    tmp.set(...goal).sub(controls.target)
    // Déplacement amorti vers la cible, la caméra garde son décalage.
    const step = tmp.length() > 50 ? 0.15 : 1
    tmp.multiplyScalar(step)
    controls.target.add(tmp)
    camera.position.add(tmp)
    if (zoomRequest && zoomRequest.nonce !== lastZoom.current) {
      lastZoom.current = zoomRequest.nonce
      const dir = camera.position.clone().sub(controls.target).normalize()
      if (dir.lengthSq() === 0) dir.set(0, 0.5, 1).normalize()
      camera.position.copy(controls.target).add(dir.multiplyScalar(zoomRequest.distance))
    }
    controls.update()
  })
  return null
}

export default function SolarSystemExplorer({ tours = [] }: { tours?: Tour[] }) {
  const reducedMotion = useReducedMotion()
  const timeRef = useRef(startOfTodayUtc())
  const [displayTime, setDisplayTime] = useState(timeRef.current)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<number>(SPEEDS[0].days)
  const [mode, setMode] = useState<ScaleMode>("pedagogique")
  const [selected, setSelected] = useState<Target | null>(null)
  const [hd, setHd] = useState(true)
  const [showList, setShowList] = useState(false)
  const [tour, setTour] = useState<{ tour: Tour; step: number } | null>(null)
  const [zoomRequest, setZoomRequest] = useState<{ distance: number; nonce: number } | null>(null)
  const controlsRef = useRef<OrbitControlsHandle | null>(null)
  const { data: stars } = useData("/data/stars.json", StarsFileSchema)
  const epoch = useMemo(() => startOfTodayUtc(), [])

  // Rafraîchit l'affichage de la date ~10 fois par seconde (la scène, elle, est mise à jour à chaque image).
  useEffect(() => {
    const id = window.setInterval(() => setDisplayTime(timeRef.current), 100)
    return () => window.clearInterval(id)
  }, [])

  const setTime = useCallback((t: number) => {
    timeRef.current = Math.min(MAX_DATE, Math.max(MIN_DATE, t))
    setDisplayTime(timeRef.current)
  }, [])

  const select = useCallback((t: Target | null) => {
    setSelected(t)
  }, [])

  const goToStep = useCallback(
    (t: Tour, step: number) => {
      const s = t.etapes[step]
      setTour({ tour: t, step })
      setPlaying(false)
      setMode("pedagogique")
      setTime(Date.parse(`${s.date}T12:00:00Z`))
      setSelected(s.cible)
      setZoomRequest({ distance: ZOOM_DISTANCE[s.zoom], nonce: Date.now() })
    },
    [setTime],
  )

  const stars3d = useMemo(() => (stars ? stars.etoiles.map(([ra, dec, mag, ci]) => ({ ra, dec, mag, ci })) : []), [stars])
  const date = new Date(displayTime)

  const rows = useMemo(() => {
    const earth = heliocentricEcliptic(Body.Earth, date)
    return BODIES.map((b) => {
      const v = heliocentricEcliptic(b.body, date)
      const d = distanceAU(v)
      const de = b.id === "terre" ? 0 : distanceAU([v[0] - earth[0], v[1] - earth[1], v[2] - earth[2]])
      return { ...b, distSoleil: d, distTerre: de }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayTime])

  const sel = rows.find((r) => r.id === selected)
  const step = tour ? tour.tour.etapes[tour.step] : null

  return (
    <div className="relative h-full w-full">
      <Canvas
        camera={{ position: [0, 45, 70], fov: 50, near: 0.0001, far: 20000 }}
        gl={{ antialias: true, alpha: false, logarithmicDepthBuffer: true }}
        dpr={[1, 2]}
        onPointerMissed={() => select(null)}
      >
        <color attach="background" args={["#000"]} />
        <PerformanceMonitor onDecline={() => setHd(false)} />
        <AdaptiveDpr pixelated />
        <ambientLight intensity={0.12} />
        <TimeDriver timeRef={timeRef} playing={playing} speed={speed} />
        {stars3d.length > 0 && (
          // Vraies étoiles (HYG), repère équatorial incliné de l'obliquité pour s'aligner sur l'écliptique.
          <group rotation={[-OBLIQUITY_J2000, 0, 0]}>
            <StarPoints stars={stars3d} radius={9000} scale={1.2} limit={5.5} />
          </group>
        )}
        <Suspense fallback={null}>
          <Sun mode={mode} onSelect={() => select("soleil")} hd={hd} />
          {BODIES.map((b) => (
            <Planet key={b.id} info={b} mode={mode} timeRef={timeRef} selected={selected === b.id} onSelect={() => select(b.id)} hd={hd} />
          ))}
        </Suspense>
        {BODIES.map((b) => (
          <Orbit key={b.id} info={b} mode={mode} epoch={epoch} />
        ))}
        <CameraControls autoRotate={false} controlsRef={controlsRef} minDistance={mode === "reelle" ? 0.0005 : 1} maxDistance={mode === "reelle" ? 1200 : 400} />
        <FocusController target={selected} timeRef={timeRef} mode={mode} controlsRef={controlsRef} zoomRequest={zoomRequest} />
      </Canvas>

      {/* Bandeau d'échelle : toujours visible. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-3">
        <p role="status" className="pointer-events-auto max-w-2xl verre rounded-2xl border-accent/40 px-5 py-2.5 text-center text-sm">
          {mode === "pedagogique" ? (
            <>
              <strong>Échelle pédagogique</strong>
              {/* Sur téléphone, une version courte : la version complète recouvrirait les visites guidées. */}
              <span className="sm:hidden"> : distances compressées, planètes agrandies. Seules les positions sont réelles.</span>
              <span className="max-sm:hidden">
                {" "}
                : distances compressées (racine carrée de la distance) et planètes très agrandies. Les positions et les directions sont
                réelles, les tailles et les écarts non.
              </span>
            </>
          ) : (
            <>
              <strong>Échelle réelle</strong>
              <span className="sm:hidden"> : distances et tailles à la même échelle ; les étiquettes situent les planètes.</span>
              <span className="max-sm:hidden">
                {" "}
                : distances et tailles à la même échelle (10 unités = 1 UA). Les planètes sont alors minuscules : leurs étiquettes indiquent
                où elles se trouvent.
              </span>
            </>
          )}
        </p>
      </div>

      {/* Contrôles du temps et de l'échelle */}
      <div className="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-background via-background/80 to-transparent p-3 pt-10">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => setPlaying(!playing)} aria-pressed={playing}>
            {playing ? <Pause className="mr-1 h-4 w-4" aria-hidden /> : <Play className="mr-1 h-4 w-4" aria-hidden />}
            {playing ? "Pause" : "Lecture"}
          </Button>
          <div role="radiogroup" aria-label="Vitesse du temps" className="flex gap-1">
            {SPEEDS.map((s) => (
              <Button key={s.id} size="sm" role="radio" aria-checked={speed === s.days} variant={speed === s.days ? "secondary" : "ghost"} onClick={() => setSpeed(s.days)}>
                {s.label}
              </Button>
            ))}
          </div>
          <Button size="sm" variant="outline" onClick={() => setTime(startOfTodayUtc())}>
            <CalendarDays className="mr-1 h-4 w-4" aria-hidden />
            Aujourd&apos;hui
          </Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Choisir une date</span>
            <input
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={toInputValue(displayTime)}
              onChange={(e) => e.target.value && setTime(Date.parse(`${e.target.value}T12:00:00Z`))}
              className="champ py-1.5"
            />
          </label>
          <div role="radiogroup" aria-label="Échelle" className="ml-auto flex gap-1">
            <Button size="sm" role="radio" aria-checked={mode === "pedagogique"} variant={mode === "pedagogique" ? "secondary" : "ghost"} onClick={() => setMode("pedagogique")}>
              Pédagogique
            </Button>
            <Button size="sm" role="radio" aria-checked={mode === "reelle"} variant={mode === "reelle" ? "secondary" : "ghost"} onClick={() => setMode("reelle")}>
              Réelle
            </Button>
          </div>
          <Button size="sm" variant="ghost" onClick={() => (select(null), controlsRef.current?.reset())} aria-label="Réinitialiser la vue">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShowList(!showList)} aria-expanded={showList} aria-controls="liste-objets">
            <ListTree className="mr-1 h-4 w-4" aria-hidden />
            Liste
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <p className="w-44 shrink-0 font-mono text-sm" aria-live="off">
            {dateFmt.format(date)}
          </p>
          <input
            type="range"
            aria-label="Curseur de temps (1900 à 2100)"
            min={MIN_DATE / DAY}
            max={MAX_DATE / DAY}
            step={1}
            value={Math.round(displayTime / DAY)}
            onChange={(e) => setTime(Number(e.target.value) * DAY + DAY / 2)}
            className="w-full accent-[hsl(var(--primary))]"
          />
        </div>
        {reducedMotion && playing && <p className="text-xs text-muted-foreground">Animation lancée à ta demande (réduction des animations activée dans ton système).</p>}
      </div>

      {/* Visites guidées */}
      {tours.length > 0 && (
        <div className="absolute left-3 top-16 w-[min(90vw,18rem)] space-y-2 max-sm:top-[6rem]">
          {!tour ? (
            <details className="verre p-3 text-sm">
              <summary className="cursor-pointer font-semibold">Visites guidées</summary>
              <ul className="mt-2 space-y-1">
                {tours.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => goToStep(t, 0)} className="w-full rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-foreground/10">
                      <span className="font-medium">{t.titre}</span>
                      <span className="block text-xs text-muted-foreground">{t.description}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            <div role="region" aria-label={`Visite : ${tour.tour.titre}`} className="verre border-accent/50 p-3 text-sm">
              <div className="mb-1 flex items-center justify-between">
                <p className="font-semibold">{tour.tour.titre}</p>
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setTour(null)} aria-label="Quitter la visite">
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Étape {tour.step + 1} / {tour.tour.etapes.length} · {dateFmt.format(new Date(`${step!.date}T12:00:00Z`))}
              </p>
              <p className="mt-2" aria-live="polite">
                {step!.legende}
              </p>
              <div className="mt-3 flex justify-between">
                <Button size="sm" variant="outline" disabled={tour.step === 0} onClick={() => goToStep(tour.tour, tour.step - 1)}>
                  ← Précédente
                </Button>
                <Button size="sm" disabled={tour.step === tour.tour.etapes.length - 1} onClick={() => goToStep(tour.tour, tour.step + 1)}>
                  Suivante →
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Panneau de l'objet sélectionné */}
      {selected && (
        <div role="region" aria-label="Objet sélectionné" className="absolute right-3 top-16 w-[min(90vw,19rem)] verre p-5 text-sm max-sm:top-[6rem]">
          <div className="flex items-start justify-between">
            <p className="font-display text-xl font-semibold">{selected === "soleil" ? "Soleil" : sel?.nom}</p>
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => select(null)} aria-label="Fermer">
              <X className="h-4 w-4" />
            </Button>
          </div>
          {selected === "soleil" ? (
            <p className="mt-2 text-muted-foreground">Notre étoile, au centre de la scène. La lumière met environ 8 min 19 s pour en parvenir à la Terre.</p>
          ) : (
            sel && (
              <dl className="mt-2 space-y-1">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Distance au Soleil</dt>
                  <dd>{formatNumber(sel.distSoleil, 3)} UA</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">soit</dt>
                  <dd>{formatNumber((sel.distSoleil * AU_KM) / 1e6, 1)} millions de km</dd>
                </div>
                {sel.id !== "terre" && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Distance à la Terre</dt>
                    <dd>{formatNumber(sel.distTerre, 3)} UA</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Lumière du Soleil</dt>
                  <dd>{formatDuration(lightTravelSeconds(sel.distSoleil * AU_KM))}</dd>
                </div>
                <p className="pt-2 text-xs text-muted-foreground">Le {dateFmt.format(date)}, calcul Astronomy Engine.</p>
                <Link href={`/planetes/${sel.id}`} className="mt-2 inline-block font-semibold text-primary underline underline-offset-4">
                  Fiche {sel.nom} →
                </Link>
              </dl>
            )
          )}
        </div>
      )}

      {/* Alternative textuelle : liste des objets visibles, navigable au clavier. */}
      <div id="liste-objets" hidden={!showList} className="absolute bottom-32 right-3 max-h-[50vh] w-[min(92vw,24rem)] overflow-auto verre p-3 text-sm">
        <table className="w-full">
          <caption className="mb-2 text-left font-semibold">Objets de la scène, le {dateFmt.format(date)}</caption>
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="text-left">Objet</th>
              <th scope="col" className="text-right">Soleil (UA)</th>
              <th scope="col" className="text-right">Terre (UA)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="py-0.5 text-left font-normal">
                  <button type="button" onClick={() => select(r.id)} className="underline-offset-4 hover:underline">
                    {r.nom}
                    {r.planeteNaine ? " (planète naine)" : ""}
                  </button>
                </th>
                <td className="text-right font-mono">{formatNumber(r.distSoleil, 2)}</td>
                <td className="text-right font-mono">{r.id === "terre" ? "—" : formatNumber(r.distTerre, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-muted-foreground">Position dans la scène (échelle {mode === "reelle" ? "réelle" : "pédagogique"}) : rayon de l&apos;orbite de la Terre = {formatNumber(sceneDistance(1, mode), 1)} unités.</p>
      </div>
    </div>
  )
}
