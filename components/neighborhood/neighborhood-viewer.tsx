"use client"

import { useMemo, useRef, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { Billboard, Line } from "@react-three/drei"
import { CameraControls, type OrbitControlsHandle } from "@/components/camera-controls"
import { LabelLayer, LabelProjector, type SceneLabel } from "@/components/scene/label-layer"
import { useReducedMotion } from "@/hooks/use-reduced-motion"
import type { Neighbor } from "@/lib/data-schemas"
import { bvToRgb, nomAffiche } from "@/lib/stars"
import { formatNumber, pcToLy } from "@/lib/units"

/** Repère équatorial HYG (x vers le point vernal, z vers le pôle Nord) → scène (y vers le haut). 1 unité = 1 parsec. */
const toScene = (s: Neighbor): [number, number, number] => [s.x, s.z, -s.y]

/** Taille d'affichage selon la luminosité (magnitude absolue) : pas à l'échelle, bornée pour rester visible. */
function displayRadius(absmag: number | null): number {
  if (absmag === null) return 0.04
  return Math.min(0.16, Math.max(0.035, 0.06 * 10 ** (-0.1 * (absmag - 4.83))))
}

const RINGS = [1, 2, 3, 4, 5]

function ringPoints(r: number): [number, number, number][] {
  return Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2
    return [r * Math.cos(a), 0, r * Math.sin(a)]
  })
}

export default function NeighborhoodViewer({ stars }: { stars: Neighbor[] }) {
  const reduced = useReducedMotion()
  const [selected, setSelected] = useState<number | null>(null)
  const [autoRotate, setAutoRotate] = useState(!reduced)
  const [allNames, setAllNames] = useState(false)
  const controlsRef = useRef<OrbitControlsHandle | null>(null)
  const layerRef = useRef<HTMLDivElement>(null)

  const labels = useMemo<SceneLabel[]>(() => {
    const out: SceneLabel[] = [{ key: "soleil", position: [0, 0.12, 0], text: "Soleil", className: "text-xs font-semibold text-amber-300" }]
    // Les plus brillantes d'abord ; un compagnon serré (système double) ne reçoit pas d'étiquette propre, sauf s'il est sélectionné.
    const placees: [number, number, number][] = []
    const ordre = stars.map((s, i) => i).sort((a, b) => stars[a].mag - stars[b].mag)
    ordre.forEach((i) => {
      const s = stars[i]
      const principal = s.dist < 2.7 || s.mag < 2
      if (!allNames && !principal && i !== selected) return
      const [x, y, z] = toScene(s)
      const serre = placees.some(([px, py, pz]) => Math.hypot(px - x, py - y, pz - z) < 0.2)
      if (serre && i !== selected) return
      placees.push([x, y, z])
      out.push({
        key: `${s.nom}-${i}`,
        position: [x, y + 0.14, z],
        text: nomAffiche(s.nom),
        className: i === selected ? "text-xs font-semibold text-primary" : "text-[11px] text-slate-300",
        onClick: () => setSelected(i),
      })
    })
    RINGS.forEach((r) =>
      out.push({
        key: `ring-${r}`,
        position: [r * Math.SQRT1_2, 0, r * Math.SQRT1_2],
        text: `${r} pc · ${formatNumber(pcToLy(r), 1)} al`,
        className: "font-mono text-[10px] text-cyan-300/70",
      }),
    )
    return out
  }, [stars, selected, allNames])

  const star = selected === null ? null : stars[selected]

  return (
    <div className="relative h-full w-full">
      <p className="sr-only">
        Vue 3D des {stars.length} étoiles situées à moins de 5 parsecs du Soleil. Faire glisser pour tourner, molette pour zoomer. Le
        tableau sous la scène donne les mêmes informations.
      </p>
      <Canvas camera={{ position: [5, 3.5, 6.5], fov: 50, near: 0.01, far: 200 }} gl={{ alpha: false, antialias: true }} dpr={[1, 2]}>
        <color attach="background" args={["#000005"]} />
        <ambientLight intensity={0.6} />
        <mesh>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshBasicMaterial color="#ffd27a" />
        </mesh>
        {RINGS.map((r) => (
          <Line key={r} points={ringPoints(r)} color="#22d3ee" transparent opacity={r === 5 ? 0.35 : 0.18} lineWidth={1} />
        ))}
        {stars.map((s, i) => {
          const p = toScene(s)
          const [r, g, b] = bvToRgb(s.ci)
          return (
            <group key={`${s.nom}-${i}`}>
              <Line points={[p, [p[0], 0, p[2]]]} color="#64748b" transparent opacity={0.35} lineWidth={1} />
              <mesh
                position={p}
                onClick={(e) => {
                  e.stopPropagation()
                  setSelected(i)
                }}
                onPointerOver={() => (document.body.style.cursor = "pointer")}
                onPointerOut={() => (document.body.style.cursor = "")}
              >
                <sphereGeometry args={[displayRadius(s.absmag), 16, 16]} />
                <meshBasicMaterial color={[r, g, b]} />
              </mesh>
              {i === selected && (
                <Billboard position={p}>
                  <mesh>
                    <ringGeometry args={[0.2, 0.24, 32]} />
                    <meshBasicMaterial color="#f5b642" />
                  </mesh>
                </Billboard>
              )}
            </group>
          )
        })}
        <CameraControls autoRotate={autoRotate} controlsRef={controlsRef} minDistance={1} maxDistance={40} />
        <LabelProjector labels={labels} layerRef={layerRef} />
      </Canvas>
      <LabelLayer labels={labels} layerRef={layerRef} />

      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-md border border-border bg-background/80 px-3 py-1.5 text-sm backdrop-blur hover:bg-accent/20"
          onClick={() => setAutoRotate((v) => !v)}
          aria-pressed={autoRotate}
        >
          Rotation auto
        </button>
        <button
          type="button"
          className="rounded-md border border-border bg-background/80 px-3 py-1.5 text-sm backdrop-blur hover:bg-accent/20"
          onClick={() => setAllNames((v) => !v)}
          aria-pressed={allNames}
        >
          Tous les noms
        </button>
        <button
          type="button"
          className="rounded-md border border-border bg-background/80 px-3 py-1.5 text-sm backdrop-blur hover:bg-accent/20"
          onClick={() => controlsRef.current?.reset()}
        >
          Réinitialiser la vue
        </button>
      </div>

      {star && (
        <div
          className="absolute bottom-3 right-3 w-72 rounded-xl border border-border bg-background/90 p-4 text-sm backdrop-blur"
          role="region"
          aria-live="polite"
          aria-label="Étoile sélectionnée"
        >
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold">{nomAffiche(star.nom)}</h3>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Fermer"
            >
              ✕
            </button>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            {star.designation && (
              <>
                <dt className="text-muted-foreground">Désignation</dt>
                <dd>{star.designation}</dd>
              </>
            )}
            <dt className="text-muted-foreground">Distance</dt>
            <dd>
              {formatNumber(star.dist, 2)} pc · {formatNumber(pcToLy(star.dist), 2)} al
            </dd>
            <dt className="text-muted-foreground">Type spectral</dt>
            <dd>{star.spect ?? "donnée non disponible"}</dd>
            <dt className="text-muted-foreground">Magnitude apparente</dt>
            <dd>{formatNumber(star.mag, 2)}</dd>
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">
            La lumière que tu verrais de cette étoile est partie il y a environ {formatNumber(pcToLy(star.dist), 1)} ans.
            {star.mag > 6.5 && " Elle est trop faible pour être vue à l'œil nu."}
          </p>
        </div>
      )}
    </div>
  )
}
