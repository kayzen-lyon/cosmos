import { describe, expect, it } from "vitest"
import { SOURCES, getSource } from "./sources"

describe("sources", () => {
  it("les identifiants sont uniques", () => {
    const ids = SOURCES.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it("une source inconnue lève une erreur", () => {
    expect(() => getSource("inexistante")).toThrow()
  })
  it("les licences ShareAlike sont bien déclarées", () => {
    expect(getSource("hyg").licence).toBe("CC BY-SA 4.0")
    expect(getSource("openngc").licence).toBe("CC BY-SA 4.0")
  })
})
