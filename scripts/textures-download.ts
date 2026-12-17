/**
 * Textures Solar System Scope (CC BY 4.0) → public/textures/<nom>-{1k,2k}.webp
 * Crédit obligatoire : « Solar System Scope (CC BY 4.0) » (affiché sur les pages et dans /sources).
 * Pluton et Cérès n'ont que des textures « fictional » chez Solar System Scope : on utilise à la place les vraies
 * mosaïques globales des missions New Horizons et Dawn, diffusées par l'USGS Astrogeology (domaine public, « citer les auteurs »).
 */
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { ROOT } from "./lib"

/** Mosaïques USGS en projection équirectangulaire, niveaux de gris (caméras panchromatiques). */
const USGS: Record<string, string> = {
  // Pluto New Horizons LORRI-MVIC Global Mosaic 300m — NASA / JHUAPL / SwRI / LPI. L'hémisphère non survolé de près reste sombre.
  pluton: "https://planetarymaps.usgs.gov/mosaic/Pluto_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif",
  // Ceres Dawn FC Global Mosaic 400m — NASA/JPL-Caltech/UCLA/MPS/DLR/IDA.
  ceres: "https://planetarymaps.usgs.gov/mosaic/Ceres_Dawn_FC_DLR_global_20ppd_Oct2015.tif",
}

async function downloadBinary(url: string): Promise<Buffer> {
  const cache = path.join(ROOT, ".cache")
  mkdirSync(cache, { recursive: true })
  const file = path.join(cache, createHash("sha1").update(url).digest("hex").slice(0, 16))
  if (existsSync(file)) return readFileSync(file)
  console.log(`↓ ${url}`)
  const res = await fetch(url, { headers: { "User-Agent": "cosmos-educational-site/1.0 (build script)" } })
  if (!res.ok) throw new Error(`Téléchargement impossible (${res.status}) : ${url}`)
  const buf = Buffer.from(await res.arrayBuffer())
  writeFileSync(file, buf)
  return buf
}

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
  for (const [name, url] of Object.entries(USGS)) {
    const out2k = path.join(dir, `${name}-2k.webp`)
    if (existsSync(out2k) && !process.argv.includes("--refresh")) continue
    const buf = await downloadBinary(url)
    const img = () => sharp(buf, { limitInputPixels: false })
    await img().resize(2048, 1024, { fit: "fill" }).webp({ quality: 82 }).toFile(out2k)
    await img().resize(1024, 512, { fit: "fill" }).webp({ quality: 80 }).toFile(path.join(dir, `${name}-1k.webp`))
    console.log(`✓ ${name} (USGS)`)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
