/** Utilitaires pour les étoiles (noms, couleurs, tailles, coordonnées). */

const GREEK: Record<string, string> = {
  Alp: "α", Bet: "β", Gam: "γ", Del: "δ", Eps: "ε", Zet: "ζ", Eta: "η", The: "θ", Iot: "ι", Kap: "κ", Lam: "λ", Mu: "μ",
  Nu: "ν", Xi: "ξ", Omi: "ο", Pi: "π", Rho: "ρ", Sig: "σ", Tau: "τ", Ups: "υ", Phi: "φ", Chi: "χ", Psi: "ψ", Ome: "ω",
}

/** « Alp-1 » + « Cen » → « α¹ Cen » ; Flamsteed « 61 » + « Cyg » → « 61 Cyg ». */
export function designation(bayer: string, flam: string, con: string): string | null {
  if (!con) return null
  if (bayer) {
    const [letter, idx] = bayer.split("-")
    const g = GREEK[letter] ?? letter
    const sup = idx ? String(idx).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]) : ""
    return `${g}${sup} ${con}`
  }
  if (flam) return `${flam} ${con}`
  return null
}

/**
 * Noms usuels en français lorsqu'ils diffèrent du nom officiel de l'UAI (catalogue WGSN).
 * Le nom officiel reste affiché à côté.
 */
export const NOMS_FRANCAIS: Record<string, string> = {
  Sol: "Soleil",
  Vega: "Véga",
  Betelgeuse: "Bételgeuse",
  Altair: "Altaïr",
  Polaris: "Étoile polaire",
  Spica: "L'Épi (Spica)",
  Regulus: "Régulus",
  Aldebaran: "Aldébaran",
  Antares: "Antarès",
  "Rigil Kentaurus": "Alpha du Centaure A",
  Toliman: "Alpha du Centaure B",
  "Proxima Centauri": "Proxima du Centaure",
  "Barnard's Star": "Étoile de Barnard",
  Achernar: "Achernar",
  Hadar: "Hadar",
  Mimosa: "Mimosa",
  Bellatrix: "Bellatrix",
  Alnilam: "Alnilam",
  Alnitak: "Alnitak",
  Mintaka: "Mintaka",
  Saiph: "Saïph",
  Mizar: "Mizar",
  Alcor: "Alcor",
}

export const nomAffiche = (nom: string) => NOMS_FRANCAIS[nom] ?? nom

/**
 * Couleur approximative d'une étoile à partir de son indice de couleur B-V,
 * via la température effective (formule de Ballesteros 2012) puis une approximation du corps noir.
 */
export function bvToTemperature(bv: number): number {
  const b = Math.min(Math.max(bv, -0.4), 2.0)
  return 4600 * (1 / (0.92 * b + 1.7) + 1 / (0.92 * b + 0.62))
}

export function temperatureToRgb(kelvin: number): [number, number, number] {
  // Approximation de Tanner Helland (ajustement du rayonnement du corps noir), résultat dans [0, 1].
  const t = kelvin / 100
  let r: number
  let g: number
  let b: number
  if (t <= 66) {
    r = 255
    g = 99.4708025861 * Math.log(t) - 161.1195681661
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592)
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492)
    b = 255
  }
  const c = (v: number) => Math.min(255, Math.max(0, v)) / 255
  return [c(r), c(g), c(b)]
}

export const bvToRgb = (bv: number | null): [number, number, number] => (bv === null ? [1, 1, 1] : temperatureToRgb(bvToTemperature(bv)))

/** Taille de point selon la magnitude : les étoiles brillantes (magnitude faible) sont plus grosses. */
export function magnitudeToSize(mag: number, limit = 6.5): number {
  const m = Math.min(Math.max(mag, -1.5), limit)
  return 1 + (limit - m) * 0.9
}

/** Convertit (ascension droite, déclinaison) en degrés vers un point de la sphère céleste (repère équatorial, y vers le pôle nord céleste). */
export function radecToVector(raDeg: number, decDeg: number, r = 1): [number, number, number] {
  const ra = (raDeg * Math.PI) / 180
  const dec = (decDeg * Math.PI) / 180
  return [r * Math.cos(dec) * Math.cos(ra), r * Math.sin(dec), -r * Math.cos(dec) * Math.sin(ra)]
}

/** Ascension droite en degrés → « 6 h 45 min ». */
export function formatRa(raDeg: number): string {
  const h = (((raDeg % 360) + 360) % 360) / 15
  const hh = Math.floor(h)
  const mm = Math.round((h - hh) * 60)
  return `${mm === 60 ? hh + 1 : hh} h ${String(mm === 60 ? 0 : mm).padStart(2, "0")} min`
}

export function formatDec(decDeg: number): string {
  const sign = decDeg < 0 ? "−" : "+"
  const a = Math.abs(decDeg)
  const d = Math.floor(a)
  const m = Math.round((a - d) * 60)
  return `${sign}${m === 60 ? d + 1 : d}° ${String(m === 60 ? 0 : m).padStart(2, "0")}′`
}
