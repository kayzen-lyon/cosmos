import { readFileSync } from "node:fs"
import path from "node:path"
import type { ZodType } from "zod"

/** Lecture côté serveur (au build) d'un fichier de public/data, validé avec zod. */
export function readPublicData<T>(name: string, schema: ZodType<T>): T {
  return schema.parse(JSON.parse(readFileSync(path.join(process.cwd(), "public", "data", name), "utf8")))
}
