/**
 * Textures Solar System Scope (CC BY 4.0) → public/textures/<nom>-{1k,2k}.webp
 * Crédit obligatoire : « Solar System Scope (CC BY 4.0) » (affiché sur les pages et dans /sources).
 * Pluton et Cérès n'ont pas de texture réelle chez Solar System Scope (seulement des textures « fictional ») : on n'en utilise pas.
 */
import { existsSync, mkdirSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { ROOT } from "./lib"

const BASE = "https://www.solarsystemscope.com/textures/download"
const FILES: Record<string, string> = {
  soleil: "2k_sun.jpg",
  mercure: "2k_mercury.jpg",
  venus: "2k_venus_atmosphere.jpg",
  terre: "2k_earth_daymap.jpg",
  "terre-nuages": "2k_earth_clouds.jpg",
  lune: "2k_moon.jpg",
  mars: "2k_mars.jpg",
  jupiter: "2k_jupiter.jpg",
  saturne: "2k_saturn.jpg",
  "saturne-anneaux": "2k_saturn_ring_alpha.png",
  uranus: "2k_uranus.jpg",
  neptune: "2k_neptune.jpg",
}

async function main() {
  const dir = path.join(ROOT, "public", "textures")
  mkdirSync(dir, { recursive: true })
  for (const [name, file] of Object.entries(FILES)) {
    const out2k = path.join(dir, `${name}-2k.webp`)
    if (existsSync(out2k) && !process.argv.includes("--refresh")) continue
    const res = await fetch(`${BASE}/${file}`)
    if (!res.ok) throw new Error(`${file} : ${res.status}`)
    const buf = Buffer.from(await res.arrayBuffer())
    const alpha = file.endsWith(".png")
    await sharp(buf).webp({ quality: 82, alphaQuality: 90, lossless: false }).toFile(out2k)
    await sharp(buf).resize({ width: 1024 }).webp({ quality: 80 }).toFile(path.join(dir, `${name}-1k.webp`))
    console.log(`✓ ${name}${alpha ? " (avec transparence)" : ""}`)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
