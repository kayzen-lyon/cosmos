import { z } from "zod"

/** Métadonnées obligatoires de tout fichier public/data/*.json. */
export const MetaSchema = z.object({
  source: z.string().min(1),
  sourceUrl: z.string().url(),
  licence: z.string().min(1),
  dateExtraction: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string().min(1),
  remerciement: z.string().optional(),
})
export type Meta = z.infer<typeof MetaSchema>

const num = z.number().finite()
const optNum = num.nullable()
const optStr = z.string().min(1).nullable()

/** Étoile : [ascension droite (°), déclinaison (°), magnitude apparente, indice B-V, n° Hipparcos, nom propre, désignation (Bayer/Flamsteed), constellation (IAU), distance (pc), type spectral] */
export const StarRowSchema = z.tuple([num, num, num, optNum, optNum, optStr, optStr, optStr, optNum, optStr])
export type StarRow = z.infer<typeof StarRowSchema>
export const STAR_FIELDS = ["ra", "dec", "mag", "ci", "hip", "nom", "designation", "con", "dist", "spect"] as const

export const StarsFileSchema = z.object({
  meta: MetaSchema,
  champs: z.array(z.string()),
  etoiles: z.array(StarRowSchema).min(1000),
})
export type StarsFile = z.infer<typeof StarsFileSchema>

export const NeighborSchema = z.object({
  nom: z.string().min(1),
  designation: optStr,
  hip: optNum,
  dist: num.positive(), // parsecs
  x: num,
  y: num,
  z: num, // parsecs, repère équatorial centré sur le Soleil
  mag: num,
  absmag: optNum,
  ci: optNum,
  spect: optStr,
  con: optStr,
})
export type Neighbor = z.infer<typeof NeighborSchema>
export const NeighborsFileSchema = z.object({ meta: MetaSchema, etoiles: z.array(NeighborSchema).min(10) })
export type NeighborsFile = z.infer<typeof NeighborsFileSchema>

export const ConstellationSchema = z.object({
  id: z.string().length(3),
  nom: z.string().min(1), // nom français
  latin: z.string().min(1),
  centre: z.tuple([num, num]), // [ra°, dec°]
  lignes: z.array(z.array(z.tuple([num, num]))), // segments [ra°, dec°]
})
export type Constellation = z.infer<typeof ConstellationSchema>
export const ConstellationsFileSchema = z.object({ meta: MetaSchema, constellations: z.array(ConstellationSchema).min(88) })
export type ConstellationsFile = z.infer<typeof ConstellationsFileSchema>

export const MessierSchema = z.object({
  m: z.number().int().min(1).max(110),
  ngc: optStr,
  type: z.string().min(1),
  typeCode: z.string().min(1),
  ra: num,
  dec: num,
  con: optStr,
  mag: optNum,
  nom: optStr,
  dimension: optNum, // grand axe en minutes d'arc
})
export type Messier = z.infer<typeof MessierSchema>
export const MessierFileSchema = z.object({ meta: MetaSchema, objets: z.array(MessierSchema).min(100) })
export type MessierFile = z.infer<typeof MessierFileSchema>

/** Exoplanète : [nom, étoile hôte, méthode, année, période (j), rayon (R⊕), masse (M⊕), distance (pc), température d'équilibre (K), flux reçu (Terre = 1)] */
export const ExoplanetRowSchema = z.tuple([
  z.string(),
  z.string(),
  z.string(),
  z.number().int(),
  optNum,
  optNum,
  optNum,
  optNum,
  optNum,
  optNum,
])
export type ExoplanetRow = z.infer<typeof ExoplanetRowSchema>
export const ExoplanetsFileSchema = z.object({
  meta: MetaSchema,
  champs: z.array(z.string()),
  planetes: z.array(ExoplanetRowSchema).min(1000),
})
export type ExoplanetsFile = z.infer<typeof ExoplanetsFileSchema>
