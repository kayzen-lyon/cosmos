import { z } from "zod"

const Approche = z.object({
  close_approach_date: z.string(),
  close_approach_date_full: z.string().nullable().optional(),
  relative_velocity: z.object({ kilometers_per_second: z.string() }),
  miss_distance: z.object({ kilometers: z.string(), lunar: z.string() }),
  orbiting_body: z.string(),
})
const Objet = z.object({
  id: z.string(),
  name: z.string(),
  is_potentially_hazardous_asteroid: z.boolean(),
  estimated_diameter: z.object({ meters: z.object({ estimated_diameter_min: z.number(), estimated_diameter_max: z.number() }) }),
  close_approach_data: z.array(Approche),
})
export const FeedSchema = z.object({ element_count: z.number(), near_earth_objects: z.record(z.string(), z.array(Objet)) })

export interface Passage {
  id: string
  nom: string
  date: string
  heure: string | null
  distanceKm: number
  distanceLunaire: number
  vitesseKmS: number
  diametreMin: number
  diametreMax: number
  dangereux: boolean
  sbdb: string
}

const DAY = 86_400

/** Lien vers la fiche officielle de l'objet dans la JPL Small-Body Database. */
export const sbdbUrl = (id: string) => `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(id)}`

/** Transforme la réponse NeoWs en liste de passages près de la Terre, du plus proche au plus lointain. */
export function toPassages(feed: z.infer<typeof FeedSchema>): Passage[] {
  const out: Passage[] = []
  for (const objets of Object.values(feed.near_earth_objects)) {
    for (const o of objets) {
      const a = o.close_approach_data.find((c) => c.orbiting_body === "Earth")
      if (!a) continue
      out.push({
        id: o.id,
        nom: o.name.replace(/^\((.*)\)$/, "$1"),
        date: a.close_approach_date,
        heure: a.close_approach_date_full?.split(" ")[1] ?? null,
        distanceKm: Number(a.miss_distance.kilometers),
        distanceLunaire: Number(a.miss_distance.lunar),
        vitesseKmS: Number(a.relative_velocity.kilometers_per_second),
        diametreMin: o.estimated_diameter.meters.estimated_diameter_min,
        diametreMax: o.estimated_diameter.meters.estimated_diameter_max,
        dangereux: o.is_potentially_hazardous_asteroid,
        sbdb: sbdbUrl(o.id),
      })
    }
  }
  return out.sort((a, b) => a.distanceKm - b.distanceKm)
}

const iso = (d: Date) => d.toISOString().slice(0, 10)

/** Passages des 7 prochains jours (limite de l'API), interrogés côté serveur avec la clé NASA_API_KEY, cache 24 h. */
export async function fetchPassages(today = new Date()): Promise<{ debut: string; fin: string; passages: Passage[] } | null> {
  const debut = iso(today)
  const fin = iso(new Date(today.getTime() + 6 * DAY * 1000))
  const key = process.env.NASA_API_KEY || "DEMO_KEY"
  try {
    const res = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${debut}&end_date=${fin}&api_key=${encodeURIComponent(key)}`,
      {
        next: { revalidate: DAY },
        signal: AbortSignal.timeout(15_000),
      },
    )
    if (!res.ok) return null
    return { debut, fin, passages: toPassages(FeedSchema.parse(await res.json())) }
  } catch {
    return null
  }
}
