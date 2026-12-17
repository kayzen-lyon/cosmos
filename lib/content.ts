import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { z } from "zod"
import { GLOSSARY } from "./glossary"
import { rehypeGlossary } from "./glossary-linker"
import { getSources } from "./sources"

const DIR = path.join(process.cwd(), "content", "planetes")

export const FicheFrontmatterSchema = z.object({
  titre: z.string(),
  slug: z.string(),
  categorie: z.string(),
  accroche: z.string(),
  missions: z
    .array(z.object({ nom: z.string(), agence: z.string(), annee: z.number().int(), description: z.string() }))
    .default([]),
  sources: z.array(z.string()).min(1),
})
export type FicheFrontmatter = z.infer<typeof FicheFrontmatterSchema>

export function listFiches(): string[] {
  if (!existsSync(DIR)) return []
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
}

/** Lit une fiche MDX : frontmatter validé (les sources citées doivent exister dans data/sources*.json) + corps. */
export function readFiche(slug: string): { frontmatter: FicheFrontmatter; body: string } | null {
  const file = path.join(DIR, `${slug}.mdx`)
  if (!existsSync(file)) return null
  const { data, content } = matter(readFileSync(file, "utf8"))
  const frontmatter = FicheFrontmatterSchema.parse(data)
  getSources(frontmatter.sources) // lève une erreur au build si une source n'est pas déclarée
  return { frontmatter, body: content }
}

export const glossaryRehype = rehypeGlossary(GLOSSARY.map((g) => ({ id: g.id, formes: [g.terme, ...g.variantes] })))
