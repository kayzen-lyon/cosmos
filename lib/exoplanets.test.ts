import { describe, expect, it } from "vitest"
import type { ExoplanetRow } from "@/lib/data-schemas"
import { countByYear, methodeFr } from "./exoplanets"

const row = (methode: string, annee: number): ExoplanetRow => ["p", "s", methode, annee, null, null, null, null, null, null]

describe("countByYear", () => {
  it("compte par année et par méthode, avec les années vides", () => {
    const res = countByYear([row("Transit", 2000), row("Pulsar Timing", 2000), row("Radial Velocity", 2002)])
    expect(res.map((r) => r.annee)).toEqual([2000, 2001, 2002])
    expect(res[0]).toMatchObject({ total: 2, Transit: 1, Autres: 1 })
    expect(res[1].total).toBe(0)
    expect(res[2]["Radial Velocity"]).toBe(1)
  })
  it("renvoie une liste vide sans données", () => expect(countByYear([])).toEqual([]))
})

describe("methodeFr", () => {
  it("traduit et laisse passer l'inconnu", () => {
    expect(methodeFr("Radial Velocity")).toBe("Vitesses radiales")
    expect(methodeFr("Nouvelle")).toBe("Nouvelle")
  })
})
