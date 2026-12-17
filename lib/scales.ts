import { readFileSync } from "node:fs"
import path from "node:path"
import { z } from "zod"

export const ScaleStepSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  titre: z.string().min(1),
  tailleMetres: z.number().positive(),
  tailleTexte: z.string().min(1),
  description: z.string().min(1),
  source: z.string().min(1),
})
export type ScaleStep = z.infer<typeof ScaleStepSchema>

export const SCALES: ScaleStep[] = z
  .array(ScaleStepSchema)
  .min(2)
  .parse(JSON.parse(readFileSync(path.join(process.cwd(), "data", "echelles.json"), "utf8")))
