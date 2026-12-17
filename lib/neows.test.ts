import { describe, expect, it } from "vitest"
import { toPassages } from "./neows"

const objet = (id: string, km: string, body = "Earth") => ({
  id,
  name: `(2012 ${id})`,
  is_potentially_hazardous_asteroid: false,
  estimated_diameter: { meters: { estimated_diameter_min: 10, estimated_diameter_max: 20 } },
  close_approach_data: [
    {
      close_approach_date: "2026-12-18",
      close_approach_date_full: "2026-Dec-18 00:16",
      relative_velocity: { kilometers_per_second: "10.5" },
      miss_distance: { kilometers: km, lunar: "1" },
      orbiting_body: body,
    },
  ],
})

describe("toPassages", () => {
  it("trie par distance, garde les passages près de la Terre et lie la fiche SBDB", () => {
    const res = toPassages({
      element_count: 3,
      near_earth_objects: { "2026-12-18": [objet("B", "900"), objet("A", "100"), objet("C", "50", "Mars")] },
    })
    expect(res.map((p) => p.id)).toEqual(["A", "B"])
    expect(res[0]).toMatchObject({ nom: "2012 A", heure: "00:16", vitesseKmS: 10.5 })
    expect(res[0].sbdb).toBe("https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=A")
  })
})
