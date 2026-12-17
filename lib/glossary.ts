import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { z } from "zod"

export const GlossaryEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  terme: z.string().min(1),
  variantes: z.array(z.string()).default([]),
  definition: z.string().min(1),
  sources: z.array(z.string()).default([]),
})
export type GlossaryEntry = z.infer<typeof GlossaryEntrySchema>

function load(): GlossaryEntry[] {
  const file = path.join(process.cwd(), "data", "glossaire.json")
  if (!existsSync(file)) return []
  return z.array(GlossaryEntrySchema).parse(JSON.parse(readFileSync(file, "utf8")))
}

export const GLOSSARY: GlossaryEntry[] = load().sort((a, b) => a.terme.localeCompare(b.terme, "fr"))
