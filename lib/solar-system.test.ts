import { Body } from "astronomy-engine"
import { describe, expect, it } from "vitest"
import { distanceAU, heliocentricEcliptic, heliocentricEquatorial, orbitPoints, BODIES, sceneDistance, toScene } from "./solar-system"
import { AU_KM } from "./units"

/**
 * Références : JPL Horizons (https://ssd.jpl.nasa.gov/horizons/), éphémérides de type VECTORS,
 * centre = Soleil (500@10), plan = équateur ICRF (FRAME), date = 2025-01-01 00:00 UTC, unités UA.
 * Requête effectuée le 2026-12-17.
 *
 * Écart mesuré pour la Terre : ≈ 896 km. Tolérance documentée : 1 × 10⁻⁴ UA (≈ 15 000 km), soit bien moins que l'épaisseur d'un pixel
 * dans la scène, même en échelle réelle. Astronomy Engine annonce une précision d'environ 1 minute d'arc.
 */
const DATE = new Date(Date.UTC(2025, 0, 1, 0, 0, 0))
const HORIZONS: [string, Body, [number, number, number]][] = [
  ["Terre", Body.Earth, [-1.786972174739682e-1, 8.872073469436281e-1, 3.845957709064275e-1]],
  ["Mars", Body.Mars, [-5.216960454284539e-1, 1.38157008019624, 6.477650446039902e-1]],
  ["Jupiter", Body.Jupiter, [1.056027559026878, 4.57883234648135, 1.936906502568459]],
]
const TOLERANCE_AU = 1e-4

describe("positions des planètes comparées à JPL Horizons", () => {
  for (const [nom, body, ref] of HORIZONS) {
    it(`${nom} au 1er janvier 2025`, () => {
      const v = heliocentricEquatorial(body, DATE)
      const err = Math.hypot(v[0] - ref[0], v[1] - ref[1], v[2] - ref[2])
      expect(err).toBeLessThan(TOLERANCE_AU)
    })
  }
})

describe("repère écliptique", () => {
  it("la Terre reste dans le plan de l'écliptique (z ≈ 0)", () => {
    const v = heliocentricEcliptic(Body.Earth, DATE)
    expect(Math.abs(v[2])).toBeLessThan(1e-3)
  })
  it("la Terre est à environ 0,983 UA du Soleil début janvier (périhélie)", () => {
    const d = distanceAU(heliocentricEcliptic(Body.Earth, DATE))
    expect(d).toBeGreaterThan(0.983)
    expect(d).toBeLessThan(0.9835)
    expect(d * AU_KM).toBeCloseTo(147_100_000, -6)
  })
})

describe("échelles", () => {
  it("l'échelle réelle est proportionnelle", () => {
    expect(sceneDistance(2, "reelle") / sceneDistance(1, "reelle")).toBeCloseTo(2)
  })
  it("l'échelle pédagogique conserve l'ordre des planètes", () => {
    const ds = BODIES.map((b) => distanceAU(heliocentricEcliptic(b.body, DATE)))
    const sorted = [...ds].sort((a, b) => a - b)
    const scene = sorted.map((d) => sceneDistance(d, "pedagogique"))
    expect(scene).toEqual([...scene].sort((a, b) => a - b))
  })
  it("toScene conserve la direction", () => {
    const v: [number, number, number] = [1, 0, 0]
    expect(toScene(v, "reelle")).toEqual([10, 0, -0])
  })
  it("l'orbite de la Terre est presque circulaire", () => {
    const pts = orbitPoints(BODIES[2], DATE, "reelle", 64)
    const rs = pts.map((p) => Math.hypot(...p) / 10)
    expect(Math.min(...rs)).toBeGreaterThan(0.98)
    expect(Math.max(...rs)).toBeLessThan(1.02)
  })
})
