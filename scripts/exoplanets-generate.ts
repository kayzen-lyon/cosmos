/**
 * NASA Exoplanet Archive, table pscomppars (API TAP) → public/data/exoplanets.json
 * Instantané daté ; la phrase de remerciement demandée par l'archive est stockée et affichée.
 */
import { ExoplanetsFileSchema, type ExoplanetRow } from "../lib/data-schemas"
import { download, parseCsv, round, toNum, today, writeData } from "./lib"

const COLUMNS = ["pl_name", "hostname", "discoverymethod", "disc_year", "pl_orbper", "pl_rade", "pl_bmasse", "sy_dist", "pl_eqt", "pl_insol"]
const QUERY = `select ${COLUMNS.join(",")} from pscomppars`
const URL = `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=${encodeURIComponent(QUERY)}&format=csv`

async function main() {
  const rows = parseCsv(await download(URL, { refresh: process.argv.includes("--refresh") }))
  const planetes: ExoplanetRow[] = rows
    .filter((r) => r.pl_name && r.disc_year)
    .map((r) => [
      r.pl_name,
      r.hostname,
      r.discoverymethod,
      Number(r.disc_year),
      round(toNum(r.pl_orbper), 4),
      round(toNum(r.pl_rade), 3),
      round(toNum(r.pl_bmasse), 3),
      round(toNum(r.sy_dist), 3),
      round(toNum(r.pl_eqt), 0),
      round(toNum(r.pl_insol), 3),
    ])
  planetes.sort((a, b) => a[0].localeCompare(b[0]))

  writeData("exoplanets.json", ExoplanetsFileSchema, {
    meta: {
      source: "NASA Exoplanet Archive — Planetary Systems Composite Parameters (pscomppars)",
      sourceUrl: "https://exoplanetarchive.ipac.caltech.edu/",
      licence: "Usage libre avec remerciement",
      dateExtraction: today(),
      description: "Exoplanètes confirmées, une ligne par planète (valeurs composites du catalogue).",
      remerciement:
        "This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with the National Aeronautics and Space Administration under the Exoplanet Exploration Program.",
    },
    champs: ["nom", "etoile", "methode", "annee", "periodeJours", "rayonTerre", "masseTerre", "distancePc", "temperatureK", "fluxTerre"],
    planetes,
  })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
