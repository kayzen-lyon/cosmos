/**
 * Unités astronomiques et conversions centralisées.
 *
 * Valeurs de référence :
 * - Unité astronomique : 149 597 870 700 m exactement (résolution B2 de l'UAI, 2012).
 * - Vitesse de la lumière : 299 792 458 m/s exactement (SI).
 * - Année julienne : 365,25 jours de 86 400 s (définition de l'année-lumière par l'UAI).
 * - Parsec : 648 000 / π unités astronomiques (résolution B2 de l'UAI, 2015).
 */

export const AU_KM = 149_597_870.7
export const SPEED_OF_LIGHT_KM_S = 299_792.458
export const JULIAN_YEAR_S = 365.25 * 86_400
export const LIGHT_YEAR_KM = SPEED_OF_LIGHT_KM_S * JULIAN_YEAR_S
export const PARSEC_KM = (AU_KM * 648_000) / Math.PI
export const PARSEC_LY = PARSEC_KM / LIGHT_YEAR_KM
export const LIGHT_YEAR_AU = LIGHT_YEAR_KM / AU_KM

export const auToKm = (au: number) => au * AU_KM
export const kmToAu = (km: number) => km / AU_KM
export const lyToKm = (ly: number) => ly * LIGHT_YEAR_KM
export const kmToLy = (km: number) => km / LIGHT_YEAR_KM
export const pcToKm = (pc: number) => pc * PARSEC_KM
export const kmToPc = (km: number) => km / PARSEC_KM
export const pcToLy = (pc: number) => pc * PARSEC_LY
export const lyToPc = (ly: number) => ly / PARSEC_LY
export const auToLy = (au: number) => au / LIGHT_YEAR_AU
export const lyToAu = (ly: number) => ly * LIGHT_YEAR_AU
export const metersToKm = (m: number) => m / 1000

/** Temps mis par la lumière pour parcourir une distance donnée en km, en secondes. */
export const lightTravelSeconds = (km: number) => km / SPEED_OF_LIGHT_KM_S

const nf = (digits: number) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: digits, minimumFractionDigits: 0 })

/** Formate un nombre à la française (espace fine comme séparateur de milliers, virgule décimale). */
export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "donnée non disponible"
  return nf(digits).format(value)
}

/** Formate un nombre en notation scientifique lisible : 1,2 × 10^7. */
export function formatScientific(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "donnée non disponible"
  if (value === 0) return "0"
  const exponent = Math.floor(Math.log10(Math.abs(value)))
  if (exponent >= -2 && exponent < 6) return formatNumber(value, digits)
  const mantissa = value / 10 ** exponent
  return `${formatNumber(mantissa, digits)} × 10${toSuperscript(exponent)}`
}

const SUPERSCRIPT: Record<string, string> = {
  "-": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
}

export function toSuperscript(n: number): string {
  return String(n)
    .split("")
    .map((c) => SUPERSCRIPT[c] ?? c)
    .join("")
}

/** Choisit l'unité la plus parlante pour une distance exprimée en km. */
export function formatDistanceKm(km: number): string {
  if (!Number.isFinite(km)) return "donnée non disponible"
  const ly = kmToLy(km)
  if (ly >= 0.1) return `${formatNumber(ly, ly < 10 ? 2 : 0)} al`
  const au = kmToAu(km)
  if (au >= 0.1) return `${formatNumber(au, au < 10 ? 2 : 1)} UA`
  return `${formatNumber(km, 0)} km`
}

/** Formate une durée en secondes en texte lisible (s, min, h, jours, années). */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return "donnée non disponible"
  if (seconds < 60) return `${formatNumber(seconds, 1)} s`
  if (seconds < 3600) return `${formatNumber(seconds / 60, 1)} min`
  if (seconds < 86_400) return `${formatNumber(seconds / 3600, 1)} h`
  const days = seconds / 86_400
  if (days < 365.25) return `${formatNumber(days, 1)} jours`
  return `${formatNumber(days / 365.25, 1)} ans`
}
