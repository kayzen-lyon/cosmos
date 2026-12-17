import { z } from "zod"

const ItemSchema = z.object({
  data: z.array(
    z.object({
      nasa_id: z.string(),
      title: z.string(),
      center: z.string().optional(),
      photographer: z.string().optional(),
      secondary_creator: z.string().optional(),
      date_created: z.string().optional(),
      keywords: z.array(z.string()).optional(),
    }),
  ),
  links: z.array(z.object({ href: z.string().url(), rel: z.string() })).optional(),
})
const ResponseSchema = z.object({ collection: z.object({ items: z.array(ItemSchema) }) })

export interface NasaImage {
  id: string
  titre: string
  credit: string
  annee: string | null
  apercu: string
  page: string
}

/**
 * Recherche d'images dans la NASA Image and Video Library (sans clé). Les images ne sont pas stockées :
 * on affiche l'aperçu hébergé par la NASA, le crédit fourni pour chaque image et un lien vers la page d'origine.
 * Mise en cache 24 h par Next.js.
 */
export async function searchNasaImages(query: string, limit = 6): Promise<NasaImage[] | null> {
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&keywords=${encodeURIComponent(query)}&media_type=image&page_size=40`
  try {
    const res = await fetch(url, { cache: "force-cache" }) // figé au build (voir app/planetes/[slug])
    if (!res.ok) return null
    const json = ResponseSchema.parse(await res.json())
    const out: NasaImage[] = []
    for (const it of json.collection.items) {
      const d = it.data[0]
      const preview = it.links?.find((l) => l.rel === "preview")?.href
      const credit = d.secondary_creator?.replace(/\s+/g, " ").trim() || d.photographer?.trim()
      // On ne garde que les images dont le titre cite l'objet et dont le crédit est renseigné.
      if (!preview || !credit || !d.title.toLowerCase().includes(query.toLowerCase())) continue
      out.push({
        id: d.nasa_id,
        titre: d.title,
        credit,
        annee: d.date_created?.slice(0, 4) ?? null,
        apercu: preview,
        page: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`,
      })
      if (out.length >= limit) break
    }
    return out
  } catch {
    return null
  }
}
