/**
 * HYG Database v4.4 (CC BY-SA 4.0) → public/data/stars.json (magnitude ≤ 6,5)
 *                                   → public/data/voisinage.json (étoiles à moins de 5 pc)
 * Les fichiers produits sont des œuvres dérivées et restent sous CC BY-SA 4.0.
 */
import { NeighborsFileSchema, STAR_FIELDS, StarsFileSchema, type Neighbor, type StarRow } from "../lib/data-schemas"
import { designation } from "../lib/stars"
import { download, parseCsv, round, toNum, today, writeData } from "./lib"

const URL = "https://codeberg.org/astronexus/hyg/media/branch/main/data/hyg/CURRENT/hyg_v44.csv.gz"
const MAG_LIMIT = 6.5
const NEIGHBOR_PC = 5

const meta = (description: string) => ({
  source: "HYG Database v4.4 — David Nash (astronexus)",
  sourceUrl: "https://codeberg.org/astronexus/hyg",
  licence: "CC BY-SA 4.0 (œuvre dérivée, même licence)",
  dateExtraction: today(),
  description,
})

async function main() {
  const rows = parseCsv(await download(URL, { gzip: true }))
  console.log(`${rows.length} lignes HYG lues`)

  const etoiles: StarRow[] = []
  const voisins: Neighbor[] = []

  for (const r of rows) {
    const mag = toNum(r.mag)
    const ra = toNum(r.ra)
    const dec = toNum(r.dec)
    const dist = toNum(r.dist)
    if (mag === null || ra === null || dec === null) continue
    const des = designation(r.bayer, r.flam, r.con)
    const knownDist = dist !== null && dist > 0 && dist < 100_000 ? dist : null // 100000 = distance inconnue dans HYG

    if (r.proper !== "Sol" && mag <= MAG_LIMIT) {
      etoiles.push([
        round(ra * 15, 4)!, // HYG donne l'ascension droite en heures
        round(dec, 4)!,
        round(mag, 2)!,
        round(toNum(r.ci), 3),
        toNum(r.hip),
        r.proper || null,
        des,
        r.con || null,
        round(knownDist, 2),
        r.spect || null,
      ])
    }

    if (knownDist !== null && knownDist <= NEIGHBOR_PC && r.proper !== "Sol") {
      voisins.push({
        nom: r.proper || des || (r.gl ? r.gl : `HYG ${r.id}`),
        designation: des,
        hip: toNum(r.hip),
        dist: round(knownDist, 3)!,
        x: round(toNum(r.x), 3)!,
        y: round(toNum(r.y), 3)!,
        z: round(toNum(r.z), 3)!,
        mag: round(mag, 2)!,
        absmag: round(toNum(r.absmag), 2),
        ci: round(toNum(r.ci), 3),
        spect: r.spect || null,
        con: r.con || null,
      })
    }
  }

  etoiles.sort((a, b) => a[2] - b[2])
  voisins.sort((a, b) => a.dist - b.dist)

  writeData("stars.json", StarsFileSchema, {
    meta: meta(`Étoiles de magnitude apparente inférieure ou égale à ${MAG_LIMIT} (visibles à l'œil nu dans un ciel très noir).`),
    champs: [...STAR_FIELDS],
    etoiles,
  })
  writeData("voisinage.json", NeighborsFileSchema, {
    meta: meta(`Étoiles situées à moins de ${NEIGHBOR_PC} parsecs (≈ ${(NEIGHBOR_PC * 3.2616).toFixed(1)} années-lumière) du Soleil, positions en parsecs.`),
    etoiles: voisins,
  })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
