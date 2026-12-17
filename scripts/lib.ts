import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { gunzipSync } from "node:zlib"
import type { ZodType } from "zod"

export const ROOT = path.resolve(import.meta.dirname, "..")
const CACHE = path.join(ROOT, ".cache")

export const today = () => new Date().toISOString().slice(0, 10)

/** Télécharge une ressource (mise en cache dans .cache/ pour éviter de solliciter la source à chaque build). */
export async function download(url: string, { gzip = false, refresh = false } = {}): Promise<string> {
  mkdirSync(CACHE, { recursive: true })
  const file = path.join(CACHE, createHash("sha1").update(url).digest("hex").slice(0, 16))
  if (!refresh && existsSync(file)) return readFileSync(file, "utf8")
  console.log(`↓ ${url}`)
  const res = await fetch(url, { headers: { "User-Agent": "cosmos-educational-site/1.0 (build script)" } })
  if (!res.ok) throw new Error(`Téléchargement impossible (${res.status}) : ${url}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const text = gzip ? gunzipSync(buf).toString("utf8") : buf.toString("utf8")
  writeFileSync(file, text)
  return text
}

/** Analyse un CSV simple (guillemets doubles, séparateur configurable). */
export function parseCsv(text: string, sep = ","): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else quoted = false
      } else field += c
    } else if (c === '"') quoted = true
    else if (c === sep) {
      row.push(field)
      field = ""
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++
      row.push(field)
      rows.push(row)
      row = []
      field = ""
    } else field += c
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }
  const [header, ...data] = rows.filter((r) => r.length > 1 || r[0] !== "")
  return data.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])))
}

export const toNum = (s: string | undefined): number | null => {
  if (s === undefined || s.trim() === "") return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

export const round = (n: number | null, digits: number): number | null => (n === null ? null : Number(n.toFixed(digits)))

/** Valide avec zod puis écrit le JSON dans public/data. */
export function writeData<T>(name: string, schema: ZodType<T>, data: unknown) {
  const parsed = schema.parse(data)
  const dir = path.join(ROOT, "public", "data")
  mkdirSync(dir, { recursive: true })
  const file = path.join(dir, name)
  writeFileSync(file, JSON.stringify(parsed))
  const kb = (Buffer.byteLength(JSON.stringify(parsed)) / 1024).toFixed(0)
  console.log(`✓ public/data/${name} (${kb} Ko)`)
}
