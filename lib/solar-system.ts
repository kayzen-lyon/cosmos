import { Body, HelioVector, RotateVector, Rotation_EQJ_ECL } from "astronomy-engine"

export type BodyId = "mercure" | "venus" | "terre" | "mars" | "jupiter" | "saturne" | "uranus" | "neptune" | "pluton"

export interface BodyInfo {
  id: BodyId
  nom: string
  body: Body
  /** Diamètre équatorial (km), NASA Planetary Fact Sheet. */
  diametreKm: number
  /** Période orbitale (jours), NASA Planetary Fact Sheet. */
  periodeJours: number
  couleur: string
  texture?: string
  planeteNaine?: boolean
}

/** 2 × rayon volumétrique moyen de 695 700 km (NASA Sun Fact Sheet, nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html). */
export const SUN_DIAMETER_KM = 1_391_400

export const BODIES: BodyInfo[] = [
  { id: "mercure", nom: "Mercure", body: Body.Mercury, diametreKm: 4879, periodeJours: 88.0, couleur: "#a8a29e", texture: "mercure" },
  { id: "venus", nom: "Vénus", body: Body.Venus, diametreKm: 12104, periodeJours: 224.7, couleur: "#e7c48c", texture: "venus" },
  { id: "terre", nom: "Terre", body: Body.Earth, diametreKm: 12756, periodeJours: 365.2, couleur: "#4f8fdc", texture: "terre" },
  { id: "mars", nom: "Mars", body: Body.Mars, diametreKm: 6792, periodeJours: 687.0, couleur: "#d0643b", texture: "mars" },
  { id: "jupiter", nom: "Jupiter", body: Body.Jupiter, diametreKm: 142984, periodeJours: 4331, couleur: "#d6b48c", texture: "jupiter" },
  { id: "saturne", nom: "Saturne", body: Body.Saturn, diametreKm: 120536, periodeJours: 10747, couleur: "#e5cf9a", texture: "saturne" },
  { id: "uranus", nom: "Uranus", body: Body.Uranus, diametreKm: 51118, periodeJours: 30589, couleur: "#9fd8e0", texture: "uranus" },
  { id: "neptune", nom: "Neptune", body: Body.Neptune, diametreKm: 49528, periodeJours: 59800, couleur: "#5b7fe0", texture: "neptune" },
  { id: "pluton", nom: "Pluton", body: Body.Pluto, diametreKm: 2376, periodeJours: 90560, couleur: "#c9b8a3", planeteNaine: true, texture: "pluton" },
]

export type Vec3 = [number, number, number]

/** Position héliocentrique géométrique en UA, repère écliptique J2000 (x vers le point vernal, z vers le pôle nord de l'écliptique). */
export function heliocentricEcliptic(body: Body, date: Date): Vec3 {
  const eq = HelioVector(body, date)
  const ecl = RotateVector(Rotation_EQJ_ECL(), eq)
  return [ecl.x, ecl.y, ecl.z]
}

/** Position héliocentrique géométrique en UA, repère équatorial J2000 (comparable aux vecteurs ICRF de JPL Horizons). */
export function heliocentricEquatorial(body: Body, date: Date): Vec3 {
  const v = HelioVector(body, date)
  return [v.x, v.y, v.z]
}

export const distanceAU = (v: Vec3) => Math.hypot(v[0], v[1], v[2])

export type ScaleMode = "pedagogique" | "reelle"

/** Unités de scène par UA en échelle réelle. */
export const REAL_UNITS_PER_AU = 10

/**
 * Distance au Soleil dans la scène.
 * - réelle : proportionnelle (10 unités = 1 UA) ;
 * - pédagogique : compressée en racine carrée, pour voir toutes les planètes à la fois.
 */
export function sceneDistance(au: number, mode: ScaleMode): number {
  return mode === "reelle" ? au * REAL_UNITS_PER_AU : Math.sqrt(au) * 12
}

/** Rayon d'affichage d'un corps. Échelle réelle : même échelle que les distances. Pédagogique : agrandi et compressé. */
export function sceneRadius(diametreKm: number, mode: ScaleMode): number {
  if (mode === "reelle") return (diametreKm / 2 / 149_597_870.7) * REAL_UNITS_PER_AU
  return 0.25 + Math.pow(diametreKm / 12756, 0.45) * 0.45
}

export function sunSceneRadius(mode: ScaleMode): number {
  return mode === "reelle" ? sceneRadius(SUN_DIAMETER_KM, "reelle") : 2.2
}

/** Convertit une position écliptique (UA) en position de scène three.js (y vers le haut = pôle nord de l'écliptique). */
export function toScene(v: Vec3, mode: ScaleMode): Vec3 {
  const r = distanceAU(v)
  if (r === 0) return [0, 0, 0]
  const k = sceneDistance(r, mode) / r
  return [v[0] * k, v[2] * k, -v[1] * k]
}

/** Échantillonne l'orbite (positions calculées, pas une ellipse dessinée à la main) sur une période autour de la date. */
export function orbitPoints(info: BodyInfo, date: Date, mode: ScaleMode, samples = 256): Vec3[] {
  const pts: Vec3[] = []
  const periodMs = info.periodeJours * 86_400_000
  for (let i = 0; i <= samples; i++) {
    const t = new Date(date.getTime() + (i / samples - 0.5) * periodMs)
    pts.push(toScene(heliocentricEcliptic(info.body, t), mode))
  }
  return pts
}
