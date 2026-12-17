import { z } from "zod"
import techniques from "@/data/sources.json"
import contenus from "@/data/sources-contenu.json"

export const SourceSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  titre: z.string().min(1),
  auteur: z.string().min(1),
  url: z.string().url(),
  licence: z.string().min(1),
  licenceUrl: z.string().url().optional(),
  categorie: z.enum(["bibliotheque", "donnees", "images", "textes"]),
  usage: z.string().min(1),
  obligation: z.string().min(1),
  notice: z.string().optional(),
})

export type Source = z.infer<typeof SourceSchema>

export const SOURCES: Source[] = z.array(SourceSchema).parse([...techniques, ...contenus])

const byId = new Map(SOURCES.map((s) => [s.id, s]))

export function getSource(id: string): Source {
  const s = byId.get(id)
  if (!s) throw new Error(`Source inconnue : « ${id} ». Ajoute-la dans data/sources.json avant de l'utiliser.`)
  return s
}

export const getSources = (ids: readonly string[]) => [...new Set(ids)].map(getSource)

export const CATEGORIES: Record<Source["categorie"], string> = {
  donnees: "Données",
  images: "Images et textures",
  textes: "Textes de référence",
  bibliotheque: "Logiciels et bibliothèques",
}
