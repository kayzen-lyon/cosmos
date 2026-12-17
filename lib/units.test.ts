import { describe, expect, it } from "vitest"
import {
  AU_KM,
  LIGHT_YEAR_AU,
  LIGHT_YEAR_KM,
  PARSEC_KM,
  PARSEC_LY,
  auToKm,
  formatDistanceKm,
  formatDuration,
  formatNumber,
  formatScientific,
  kmToAu,
  lightTravelSeconds,
  lyToPc,
  pcToLy,
} from "./units"

describe("constantes", () => {
  it("unité astronomique (UAI 2012)", () => {
    expect(AU_KM).toBe(149_597_870.7)
  })
  it("année-lumière = c × année julienne", () => {
    expect(LIGHT_YEAR_KM).toBeCloseTo(9_460_730_472_580.8, 0)
  })
  it("parsec ≈ 3,0857 × 10¹³ km et ≈ 3,2616 al (UAI 2015)", () => {
    expect(PARSEC_KM / 1e13).toBeCloseTo(3.0857, 4)
    expect(PARSEC_LY).toBeCloseTo(3.26156, 5)
  })
  it("1 al ≈ 63 241 UA", () => {
    expect(LIGHT_YEAR_AU).toBeCloseTo(63_241.077, 2)
  })
})

describe("conversions", () => {
  it("aller-retour UA ↔ km", () => {
    expect(kmToAu(auToKm(5.2))).toBeCloseTo(5.2, 12)
  })
  it("aller-retour pc ↔ al", () => {
    expect(lyToPc(pcToLy(1.3))).toBeCloseTo(1.3, 12)
  })
  it("la lumière du Soleil met environ 8 min 19 s pour atteindre la Terre", () => {
    expect(lightTravelSeconds(AU_KM)).toBeCloseTo(499.005, 2)
  })
})

describe("formatage", () => {
  it("utilise la virgule décimale française", () => {
    expect(formatNumber(1.5, 1)).toBe("1,5")
  })
  it("signale une donnée absente", () => {
    expect(formatNumber(Number.NaN)).toBe("donnée non disponible")
  })
  it("notation scientifique", () => {
    expect(formatScientific(5.972e24, 3)).toBe("5,972 × 10²⁴")
  })
  it("choisit l'unité de distance", () => {
    expect(formatDistanceKm(384_400)).toBe("384 400 km")
    expect(formatDistanceKm(AU_KM)).toBe("1 UA")
    expect(formatDistanceKm(PARSEC_KM)).toBe("3,26 al")
  })
  it("formate les durées", () => {
    expect(formatDuration(499)).toBe("8,3 min")
  })
})
