import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { ToursSchema, type Tour } from "./tours"

/** Visites guidées (data/visites.json), lues au build côté serveur. */
function load(): Tour[] {
  const file = path.join(process.cwd(), "data", "visites.json")
  if (!existsSync(file)) return []
  return ToursSchema.parse(JSON.parse(readFileSync(file, "utf8")))
}

export const TOURS = load()
