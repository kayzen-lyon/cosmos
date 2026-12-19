import { z } from "zod"

/** Numéros du catalogue NORAD : ISS (module Zarya) et station chinoise Tiangong (module Tianhe). */
export const STATIONS = [
  { catnr: 25544, nom: "ISS", description: "Station spatiale internationale" },
  { catnr: 48274, nom: "Tiangong", description: "Station spatiale chinoise" },
] as const

/** Éléments orbitaux au format OMM de Celestrak : seuls les champs utiles à SGP4 sont vérifiés, les autres sont conservés. */
export const OmmSchema = z
  .object({
    OBJECT_NAME: z.string(),
    OBJECT_ID: z.string(),
    EPOCH: z.string(),
    NORAD_CAT_ID: z.number(),
    MEAN_MOTION: z.number(),
    ECCENTRICITY: z.number(),
    INCLINATION: z.number(),
    RA_OF_ASC_NODE: z.number(),
    ARG_OF_PERICENTER: z.number(),
    MEAN_ANOMALY: z.number(),
    BSTAR: z.number(),
    MEAN_MOTION_DOT: z.number(),
    MEAN_MOTION_DDOT: z.number(),
  })
  .passthrough()
export type Omm = z.infer<typeof OmmSchema>

export interface OrbiteStation {
  nom: string
  description: string
  omm: Omm
}

/**
 * Éléments orbitaux des deux stations, cache de 6 heures : Celestrak ne les met à jour que quelques fois par jour
 * et demande de ne pas les télécharger plus souvent. La position est ensuite calculée dans le navigateur.
 */
export async function fetchOrbites(): Promise<OrbiteStation[]> {
  const res = await Promise.all(
    STATIONS.map(async (s): Promise<OrbiteStation | null> => {
      try {
        const r = await fetch(`https://celestrak.org/NORAD/elements/gp.php?CATNR=${s.catnr}&FORMAT=json`, {
          next: { revalidate: 21600 },
          signal: AbortSignal.timeout(15_000),
        })
        if (!r.ok) return null
        const parsed = z
          .array(OmmSchema)
          .min(1)
          .safeParse(await r.json())
        return parsed.success ? { nom: s.nom, description: s.description, omm: parsed.data[0] } : null
      } catch {
        return null
      }
    }),
  )
  return res.filter((s): s is OrbiteStation => s !== null)
}
