/**
 * OpenNGC (CC BY-SA 4.0, Mattia Verga) → public/data/messier.json (les 110 objets de Messier).
 * Le fichier produit est une œuvre dérivée et reste sous CC BY-SA 4.0.
 */
import { MessierFileSchema, type Messier } from "../lib/data-schemas"
import { download, parseCsv, round, toNum, today, writeData } from "./lib"

const BASE = "https://raw.githubusercontent.com/mattiaverga/OpenNGC/master/database_files"

export const TYPES: Record<string, string> = {
  "*": "Étoile",
  "**": "Étoile double",
  "*Ass": "Association d'étoiles",
  OCl: "Amas ouvert",
  GCl: "Amas globulaire",
  "Cl+N": "Amas et nébuleuse",
  G: "Galaxie",
  GPair: "Paire de galaxies",
  GTrpl: "Triplet de galaxies",
  GGroup: "Groupe de galaxies",
  PN: "Nébuleuse planétaire",
  HII: "Région HII (nébuleuse en émission)",
  DrkN: "Nébuleuse obscure",
  EmN: "Nébuleuse en émission",
  Neb: "Nébuleuse",
  RfN: "Nébuleuse par réflexion",
  SNR: "Rémanent de supernova",
  Nova: "Nova",
  Other: "Autre",
}

/** Noms usuels français des objets les plus connus (les autres gardent le nom commun d'OpenNGC). */
const NOMS_FR: Record<number, string> = {
  1: "Nébuleuse du Crabe",
  6: "Amas du Papillon",
  7: "Amas de Ptolémée",
  8: "Nébuleuse de la Lagune",
  11: "Amas de l'Écu de Sobieski",
  13: "Grand amas d'Hercule",
  16: "Nébuleuse de l'Aigle",
  17: "Nébuleuse Oméga",
  20: "Nébuleuse Trifide",
  24: "Petit nuage stellaire du Sagittaire",
  27: "Nébuleuse de l'Haltère",
  31: "Galaxie d'Andromède",
  33: "Galaxie du Triangle",
  42: "Grande nébuleuse d'Orion",
  43: "Nébuleuse de De Mairan",
  44: "Amas de la Ruche",
  45: "Pléiades",
  51: "Galaxie du Tourbillon",
  57: "Nébuleuse annulaire de la Lyre",
  63: "Galaxie du Tournesol",
  64: "Galaxie de l'Œil noir",
  83: "Galaxie du Moulinet austral",
  87: "Virgo A",
  76: "Petite nébuleuse de l'Haltère",
  81: "Galaxie de Bode",
  82: "Galaxie du Cigare",
  97: "Nébuleuse du Hibou",
  101: "Galaxie du Moulinet",
  104: "Galaxie du Sombrero",
}

const sexaToDeg = (s: string, hours: boolean): number | null => {
  if (!s) return null
  const sign = s.trim().startsWith("-") ? -1 : 1
  const [a, b, c] = s.replace(/^[+-]/, "").split(":").map(Number)
  const v = sign * (a + (b ?? 0) / 60 + (c ?? 0) / 3600)
  return hours ? v * 15 : v
}

async function main() {
  const rows = [
    ...parseCsv(await download(`${BASE}/NGC.csv`), ";"),
    ...parseCsv(await download(`${BASE}/addendum.csv`), ";"),
  ]
  const byName = new Map(rows.map((r) => [r.Name, r]))
  const objets = new Map<number, Messier>()

  for (const r of rows) {
    if (!r.M) continue
    const m = Number(r.M)
    // Entrée « Dup » : on prend les données de l'objet maître (colonne NGC ou IC).
    let src = r
    if (r.Type === "Dup") {
      const master = r.NGC ? byName.get(`NGC${r.NGC.padStart(4, "0")}`) : r.IC ? byName.get(`IC${r.IC.padStart(4, "0")}`) : undefined
      if (!master) continue
      src = master
    }
    if (objets.has(m) && r.Type === "Dup") continue
    const o = toMessier(m, src)
    if (o) objets.set(m, o)
  }

  // M102 : OpenNGC ne l'attribue à aucun objet (identification historique discutée). La NASA (catalogue Messier de Hubble)
  // l'identifie à la galaxie du Fuseau, NGC 5866 : on suit cette identification, signalée comme telle sur le site.
  if (!objets.has(102)) {
    const fuseau = byName.get("NGC5866")
    const o = fuseau && toMessier(102, fuseau)
    if (o) objets.set(102, { ...o, nom: "Galaxie du Fuseau (identification NASA)" })
  }

  function toMessier(m: number, src: Record<string, string>): Messier | null {
    const ra = sexaToDeg(src.RA, true)
    const dec = sexaToDeg(src.Dec, false)
    if (ra === null || dec === null) return null
    const ngc = src.Name.startsWith("NGC") ? `NGC ${Number(src.Name.slice(3, 7))}` : src.Name.startsWith("IC") ? `IC ${Number(src.Name.slice(2, 6))}` : null
    return {
      m,
      ngc,
      typeCode: src.Type,
      type: TYPES[src.Type] ?? src.Type,
      ra: round(ra, 4)!,
      dec: round(dec, 4)!,
      con: src.Const || null,
      mag: round(toNum(src["V-Mag"]) ?? toNum(src["B-Mag"]), 2),
      // Uniquement des noms français : un nom anglais d'OpenNGC sans équivalent établi n'est pas repris.
      nom: NOMS_FR[m] ?? null,
      dimension: round(toNum(src.MajAx), 2),
    }
  }

  const list = [...objets.values()].sort((a, b) => a.m - b.m)
  const missing = Array.from({ length: 110 }, (_, i) => i + 1).filter((m) => !objets.has(m))
  if (missing.length) console.warn(`Objets de Messier absents d'OpenNGC : ${missing.map((m) => `M${m}`).join(", ")}`)

  writeData("messier.json", MessierFileSchema, {
    meta: {
      source: "OpenNGC — Mattia Verga",
      sourceUrl: "https://github.com/mattiaverga/OpenNGC",
      licence: "CC BY-SA 4.0 (œuvre dérivée, même licence)",
      dateExtraction: today(),
      description: "Objets du catalogue de Messier : position (J2000), type, magnitude et taille apparente.",
      remerciement:
        "OpenNGC s'appuie sur NED (NASA/IPAC Extragalactic Database), HyperLEDA, SIMBAD (CDS, Strasbourg) et HEASARC.",
    },
    objets: list,
  })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
