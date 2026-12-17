import type { ExoplanetRow } from "@/lib/data-schemas"

/** Traduction des méthodes de détection du NASA Exoplanet Archive (colonne discoverymethod). */
export const METHODES_FR: Record<string, string> = {
  Transit: "Transit",
  "Radial Velocity": "Vitesses radiales",
  Microlensing: "Microlentille gravitationnelle",
  Imaging: "Imagerie directe",
  "Transit Timing Variations": "Variations du temps de transit",
  "Eclipse Timing Variations": "Variations du temps d'éclipse",
  Astrometry: "Astrométrie",
  "Orbital Brightness Modulation": "Modulation de luminosité orbitale",
  "Pulsar Timing": "Chronométrage de pulsar",
  "Pulsation Timing Variations": "Variations de pulsation",
  "Disk Kinematics": "Cinématique du disque",
}
export const methodeFr = (m: string) => METHODES_FR[m] ?? m

/** Méthodes affichées séparément dans le graphique par année ; les autres sont regroupées dans « Autres ». */
export const METHODES_PRINCIPALES = ["Transit", "Radial Velocity", "Microlensing", "Imaging"] as const

export type YearCount = { annee: number; total: number } & Record<string, number>

/** Nombre de découvertes par année, ventilé par méthode principale (+ « Autres »). Années sans découverte incluses (0). */
export function countByYear(rows: ExoplanetRow[]): YearCount[] {
  if (rows.length === 0) return []
  const years = rows.map((r) => r[3])
  const min = Math.min(...years)
  const max = Math.max(...years)
  const out: YearCount[] = []
  for (let y = min; y <= max; y++) {
    const base: YearCount = { annee: y, total: 0 } as YearCount
    for (const m of METHODES_PRINCIPALES) base[m] = 0
    base.Autres = 0
    out.push(base)
  }
  for (const r of rows) {
    const e = out[r[3] - min]
    const key = (METHODES_PRINCIPALES as readonly string[]).includes(r[2]) ? r[2] : "Autres"
    e[key] += 1
    e.total += 1
  }
  return out
}
