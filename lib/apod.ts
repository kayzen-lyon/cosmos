import { z } from "zod"

/** Réponse de l'API APOD (champs utilisés). Le champ copyright n'existe que si l'image n'est pas dans le domaine public. */
export const ApodSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string(),
  explanation: z.string(),
  media_type: z.string(),
  url: z.string().url().optional(),
  hdurl: z.string().url().optional(),
  thumbnail_url: z.string().url().optional(),
  copyright: z.string().optional(),
})
export type Apod = z.infer<typeof ApodSchema>

const DAY = 86_400

/**
 * Interroge l'API APOD côté serveur uniquement : la clé NASA_API_KEY ne part jamais vers le navigateur.
 * Réponse mise en cache 24 h. Les images ne sont ni copiées ni stockées : on affiche l'adresse d'origine.
 */
export async function fetchApod(): Promise<Apod | null> {
  const key = process.env.NASA_API_KEY || "DEMO_KEY"
  try {
    const res = await fetch(`https://api.nasa.gov/planetary/apod?thumbs=true&api_key=${encodeURIComponent(key)}`, {
      next: { revalidate: DAY },
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) return null
    return ApodSchema.parse(await res.json())
  } catch {
    return null
  }
}

/** Lien vers la page APOD d'origine pour une date AAAA-MM-JJ (format apYYMMDD.html). */
export function apodPageUrl(date: string): string {
  const [y, m, d] = date.split("-")
  return `https://apod.nasa.gov/apod/ap${y.slice(2)}${m}${d}.html`
}
