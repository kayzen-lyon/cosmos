"use client"

import { useMemo, useRef, useState } from "react"
import { DisqueLune } from "./disque-lune"
import { appliquer, lon180, orientation, versVecteur, type PointLunaire } from "@/lib/lune"
import type { SiteAlunissage } from "@/lib/lune-reperes"
import { formatNumber } from "@/lib/units"

export interface Relief {
  nom: string
  nomFr?: string
  type: string
  lat: number
  lon: number
  diametre: number
}

type Couche = "mers" | "crateres" | "montagnes" | "sites"
const COUCHES: { id: Couche; nom: string }[] = [
  { id: "mers", nom: "Mers et lacs" },
  { id: "crateres", nom: "Cratères" },
  { id: "montagnes", nom: "Montagnes" },
  { id: "sites", nom: "Sites d'alunissage" },
]
const coucheDe = (r: Relief): Couche => (r.type === "Crater" ? "crateres" : r.type === "Mons" ? "montagnes" : "mers")
const TYPE_FR: Record<string, string> = {
  Mare: "Mer",
  Oceanus: "Océan",
  Lacus: "Lac",
  Sinus: "Golfe",
  Palus: "Marais",
  Crater: "Cratère",
  Mons: "Chaîne de montagnes",
}

const VUES: { nom: string; centre: PointLunaire }[] = [
  { nom: "Face visible", centre: { lon: 0, lat: 0 } },
  { nom: "Face cachée", centre: { lon: 180, lat: 0 } },
  { nom: "Pôle Nord", centre: { lon: 0, lat: 89.9 } },
  { nom: "Pôle Sud", centre: { lon: 0, lat: -89.9 } },
]

type Selection = { titre: string; sousTitre: string; texte?: string; lat: number; lon: number }

const coord = (lat: number, lon: number) =>
  `${formatNumber(Math.abs(lat), 2)}° ${lat >= 0 ? "N" : "S"}, ${formatNumber(Math.abs(lon), 2)}° ${lon >= 0 ? "E" : "O"}`

/** Globe lunaire à faire tourner, avec les noms officiels de l'UAI et les sites d'alunissage. */
export function GlobeLune({ reliefs, sites }: { reliefs: Relief[]; sites: SiteAlunissage[] }) {
  const [centre, setCentre] = useState<PointLunaire>({ lon: 0, lat: 0 })
  const [glisse, setGlisse] = useState(false)
  const [couches, setCouches] = useState<Record<Couche, boolean>>({ mers: true, crateres: true, montagnes: false, sites: true })
  const [selection, setSelection] = useState<Selection | null>(null)
  const depart = useRef<{ x: number; y: number; centre: PointLunaire } | null>(null)
  const cadre = useRef<HTMLDivElement>(null)

  const R = useMemo(() => orientation(centre, 0), [centre])
  const projeter = (lat: number, lon: number) => {
    const [x, y, z] = appliquer(R, versVecteur({ lon, lat }))
    return { x, y, z, gauche: `${((x + 1) / 2) * 100}%`, haut: `${((1 - y) / 2) * 100}%` }
  }

  const tourner = (dLon: number, dLat: number) =>
    setCentre((c) => ({ lon: lon180(c.lon + dLon), lat: Math.max(-89.9, Math.min(89.9, c.lat + dLat)) }))

  // Lacs, golfes et marais de moins de 250 km : trop nombreux pour être tous nommés sans se chevaucher.
  const reliefsVus = reliefs.filter((r) => couches[coucheDe(r)] && (!["Lacus", "Sinus", "Palus"].includes(r.type) || r.diametre >= 250))
  const vue = VUES.find((v) => Math.abs(lon180(v.centre.lon - centre.lon)) < 1 && Math.abs(v.centre.lat - centre.lat) < 1)

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div>
        <div
          ref={cadre}
          className="relative mx-auto w-full max-w-[40rem] cursor-grab touch-none select-none active:cursor-grabbing"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return
            depart.current = { x: e.clientX, y: e.clientY, centre }
            e.currentTarget.setPointerCapture(e.pointerId)
            setGlisse(true)
          }}
          onPointerMove={(e) => {
            const d = depart.current
            const el = cadre.current
            if (!d || !el) return
            // Un glissement sur toute la largeur fait tourner le globe d'un demi-tour.
            const k = 180 / el.clientWidth
            setCentre({
              lon: lon180(d.centre.lon - (e.clientX - d.x) * k),
              lat: Math.max(-89.9, Math.min(89.9, d.centre.lat + (e.clientY - d.y) * k)),
            })
          }}
          onPointerUp={() => {
            depart.current = null
            setGlisse(false)
          }}
          onPointerCancel={() => {
            depart.current = null
            setGlisse(false)
          }}
        >
          <DisqueLune
            vue={{ centre, anglePole: 0, soleil: null }}
            cendree={false}
            resolution={glisse ? 0.5 : 1}
            label={`Globe de la Lune centré sur ${coord(centre.lat, centre.lon)}`}
          />
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden={glisse}>
            {reliefsVus.map((r) => {
              const p = projeter(r.lat, r.lon)
              if (p.z < (r.type === "Crater" ? 0.35 : 0.2)) return null
              const nom = r.nomFr ?? r.nom
              return (
                <button
                  key={r.nom}
                  type="button"
                  tabIndex={-1}
                  onClick={() =>
                    setSelection({
                      titre: nom,
                      sousTitre: `${TYPE_FR[r.type] ?? r.type} · ${formatNumber(r.diametre, 0)} km`,
                      texte: r.nomFr ? `Nom officiel : ${r.nom}` : undefined,
                      lat: r.lat,
                      lon: r.lon,
                    })
                  }
                  className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded px-1 text-[0.625rem] leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] hover:bg-background/70 sm:text-[0.6875rem] ${
                    r.type === "Crater" ? "text-white/75" : r.type === "Mons" ? "italic text-white/80" : "font-medium uppercase tracking-wide text-white/90"
                  }`}
                  style={{ left: p.gauche, top: p.haut, opacity: Math.min(1, (p.z - 0.15) * 2.5) }}
                >
                  {nom}
                </button>
              )
            })}
            {couches.sites &&
              sites.map((s) => {
                const p = projeter(s.lat, s.lon)
                if (p.z < 0.1) return null
                return (
                  <button
                    key={s.mission}
                    type="button"
                    tabIndex={-1}
                    title={s.mission}
                    onClick={() => setSelection({ titre: s.mission, sousTitre: `${s.agence} · ${s.date.split("-").reverse().join("/")}`, texte: s.note, lat: s.lat, lon: s.lon })}
                    className="pointer-events-auto absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-accent shadow"
                    style={{ left: p.gauche, top: p.haut }}
                  >
                    <span className="sr-only">{s.mission}</span>
                  </button>
                )
              })}
          </div>
        </div>
        <p className="legende text-center">
          Fais glisser le globe pour le tourner. Nord en haut ; l&apos;est lunaire (mer des Crises) est à droite, comme vu depuis la Terre.
          Éclairage uniforme pour bien voir les reliefs.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <p className="eyebrow mb-3">Aller à</p>
          <div className="flex flex-wrap gap-2">
            {VUES.map((v) => (
              <button key={v.nom} type="button" className="btn-outil" aria-pressed={vue?.nom === v.nom} onClick={() => setCentre(v.centre)}>
                {v.nom}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Tourner le globe">
            <button type="button" className="btn-outil" onClick={() => tourner(-30, 0)}>
              ← Ouest
            </button>
            <button type="button" className="btn-outil" onClick={() => tourner(30, 0)}>
              Est →
            </button>
            <button type="button" className="btn-outil" onClick={() => tourner(0, 30)}>
              ↑ Nord
            </button>
            <button type="button" className="btn-outil" onClick={() => tourner(0, -30)}>
              ↓ Sud
            </button>
          </div>
          <p className="mt-2 font-mono text-xs text-muted-foreground">Centre : {coord(centre.lat, centre.lon)}</p>
        </div>

        <fieldset>
          <legend className="eyebrow mb-3">Afficher</legend>
          <div className="flex flex-wrap gap-2">
            {COUCHES.map((c) => (
              <label key={c.id} className="pastille cursor-pointer gap-2 has-[:checked]:border-accent/60 has-[:checked]:bg-accent/10">
                <input
                  type="checkbox"
                  className="accent-[hsl(var(--accent))]"
                  checked={couches[c.id]}
                  onChange={(e) => setCouches((s) => ({ ...s, [c.id]: e.target.checked }))}
                />
                {c.nom}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="panel min-h-32 p-5" aria-live="polite">
          {selection ? (
            <>
              <p className="font-display text-lg font-semibold">{selection.titre}</p>
              <p className="mt-1 text-sm text-muted-foreground">{selection.sousTitre}</p>
              {selection.texte && <p className="mt-2 text-sm leading-relaxed">{selection.texte}</p>}
              <p className="mt-2 font-mono text-xs text-muted-foreground">{coord(selection.lat, selection.lon)}</p>
              <button
                type="button"
                className="btn-outil mt-3"
                onClick={() => setCentre({ lon: lon180(selection.lon), lat: Math.max(-89.9, Math.min(89.9, selection.lat)) })}
              >
                Centrer le globe ici
              </button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Touche un nom ou un point bleu sur le globe pour en savoir plus.</p>
          )}
        </div>
      </div>
    </div>
  )
}
