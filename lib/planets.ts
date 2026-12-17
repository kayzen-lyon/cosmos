import { z } from "zod"
import raw from "@/data/planetes.json"
import { MetaSchema } from "./data-schemas"
import { formatNumber, formatScientific } from "./units"

const n = z.number().nullable()
const ChiffresSchema = z.object({
  masse: n, // 10^24 kg
  diametre: n, // km
  dimensions: z.string().optional(),
  densite: n, // kg/m³
  gravite: n, // m/s²
  vitesseLiberation: n, // km/s
  rotationHeures: n, // négatif = rotation rétrograde
  jourHeures: n,
  distanceSoleil: n, // 10^6 km
  demiGrandAxeUA: z.number().optional(),
  perihelie: n,
  aphelie: n,
  periodeOrbitale: n, // jours
  periodeAnnees: z.number().optional(),
  vitesseOrbitale: n, // km/s
  inclinaison: n, // degrés
  excentricite: n,
  obliquite: n, // degrés
  temperatureMoyenne: n, // °C
  pression: n, // bars
  lunes: n,
  anneaux: z.boolean().nullable(),
  champMagnetique: z.boolean().nullable(),
})

export const PlanetSchema = z.object({
  slug: z.string(),
  nom: z.string(),
  nomAnglais: z.string(),
  type: z.enum(["tellurique", "gazeuse", "glaces", "naine"]),
  chiffres: ChiffresSchema,
  source: z.object({ id: z.string(), url: z.string().url(), note: z.string().nullable() }),
})
export type Planet = z.infer<typeof PlanetSchema>
export type PlanetSlug = "mercure" | "venus" | "terre" | "mars" | "jupiter" | "saturne" | "uranus" | "neptune" | "pluton" | "ceres"

const parsed = z.object({ meta: MetaSchema, planetes: z.array(PlanetSchema) }).parse(raw)
export const PLANETS_META = parsed.meta
export const PLANETS: Planet[] = parsed.planetes
export const getPlanet = (slug: string) => PLANETS.find((p) => p.slug === slug)

export const TYPE_LABEL: Record<Planet["type"], string> = {
  tellurique: "Planète tellurique (rocheuse)",
  gazeuse: "Planète géante gazeuse",
  glaces: "Planète géante de glaces",
  naine: "Planète naine",
}

const ND = "donnée non disponible"
const fmt = (v: number | null, unit: string, digits = 2) => (v === null ? ND : `${formatNumber(v, digits)} ${unit}`.trim())

/** Lignes du tableau « chiffres clés », dans les unités de la fiche NASA, avec conversions lisibles. */
export function keyFacts(p: Planet): { label: string; valeur: string; detail?: string }[] {
  const c = p.chiffres
  const rows: { label: string; valeur: string; detail?: string }[] = [
    {
      label: "Diamètre",
      valeur: c.diametre !== null ? fmt(c.diametre, "km", 0) : (c.dimensions ?? ND),
      detail: c.diametre !== null && p.slug !== "terre" ? `${formatNumber(c.diametre / 12756, 3)} × la Terre` : undefined,
    },
    {
      label: "Masse",
      valeur: c.masse === null ? ND : `${formatScientific(c.masse * 1e24, 3)} kg`,
      detail: c.masse !== null && p.slug !== "terre" ? `${formatNumber(c.masse / 5.97, 4)} × la Terre` : undefined,
    },
    { label: "Masse volumique moyenne", valeur: fmt(c.densite, "kg/m³", 0) },
    {
      label: "Gravité à la surface",
      valeur: fmt(c.gravite, "m/s²", 1),
      detail: c.gravite !== null ? `${formatNumber(c.gravite / 9.8, 2)} × la Terre` : undefined,
    },
    {
      label: "Distance moyenne au Soleil",
      valeur:
        c.distanceSoleil !== null
          ? `${formatNumber(c.distanceSoleil, 1)} millions de km`
          : c.demiGrandAxeUA !== undefined
            ? `${formatNumber(c.demiGrandAxeUA, 3)} UA (demi-grand axe)`
            : ND,
      detail: c.distanceSoleil !== null ? `${formatNumber((c.distanceSoleil * 1e6) / 149_597_870.7, 2)} UA` : undefined,
    },
    {
      label: "Durée d'une année (révolution)",
      valeur:
        c.periodeOrbitale !== null
          ? `${formatNumber(c.periodeOrbitale, 1)} jours terrestres`
          : c.periodeAnnees !== undefined
            ? `${formatNumber(c.periodeAnnees, 2)} années terrestres`
            : ND,
      detail:
        c.periodeOrbitale !== null && c.periodeOrbitale > 700
          ? `≈ ${formatNumber(c.periodeOrbitale / 365.25, 1)} années terrestres`
          : undefined,
    },
    {
      label: "Rotation sur elle-même",
      valeur: c.rotationHeures === null ? ND : `${formatNumber(Math.abs(c.rotationHeures), 1)} heures`,
      detail: c.rotationHeures !== null && c.rotationHeures < 0 ? "sens rétrograde (inverse de la plupart des planètes)" : undefined,
    },
    { label: "Durée d'un jour solaire", valeur: fmt(c.jourHeures, "heures", 1) },
    { label: "Inclinaison de l'axe", valeur: fmt(c.obliquite, "°", 1) },
    { label: "Température moyenne", valeur: fmt(c.temperatureMoyenne, "°C", 0) },
    {
      label: "Pression à la surface",
      valeur:
        c.pression === null
          ? p.type === "gazeuse" || p.type === "glaces"
            ? "pas de surface solide"
            : ND
          : `${formatNumber(c.pression, 5)} bar`,
    },
    { label: "Lunes connues", valeur: c.lunes === null ? ND : formatNumber(c.lunes, 0) },
    { label: "Anneaux", valeur: c.anneaux === null ? ND : c.anneaux ? "oui" : "non" },
    { label: "Champ magnétique global", valeur: c.champMagnetique === null ? "inconnu" : c.champMagnetique ? "oui" : "non" },
  ]
  return rows
}
