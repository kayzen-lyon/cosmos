import { describe, expect, it } from "vitest"
import { analyserVisibilite, direction, fenetreSoiree, lunePhase, nomPhase, versPoints, type Point } from "./ciel-ce-soir"
import { versLancements } from "./lancements"
import { analyserKp, echelleG } from "./aurores"

const point = (heure: number, hauteur: number, extra: Partial<Point> = {}): Point => ({
  date: new Date(Date.UTC(2026, 11, 19, heure)),
  azimut: 180,
  hauteur,
  magnitude: null,
  phase: null,
  ...extra,
})

describe("ciel de ce soir", () => {
  it("lit les dates Miriade comme du temps universel", () => {
    const [p] = versPoints({ data: [{ Date: "2026-12-19T16:00:00.002", Az: 10, H: 20, VMag: -2.3, Phase: 9 }] })
    expect(p.date.toISOString()).toBe("2026-12-19T16:00:00.002Z")
    expect(p.magnitude).toBe(-2.3)
  })

  it("prépare la soirée qui vient, ou celle qui s'achève avant 10 h UTC", () => {
    expect(fenetreSoiree(new Date("2026-12-19T14:00:00Z")).debut.toISOString()).toBe("2026-12-19T16:00:00.000Z")
    expect(fenetreSoiree(new Date("2026-12-20T03:00:00Z")).debut.toISOString()).toBe("2026-12-19T16:00:00.000Z")
  })

  it("ne retient que les heures de nuit noire où l'astre est assez haut", () => {
    const soleil = [point(16, 2), point(17, -8), point(18, -15), point(19, -20)]
    const astre = [point(16, 40), point(17, 30), point(18, 12), point(19, 5)]
    const v = analyserVisibilite(soleil, astre)
    expect(v.visible).toBe(true)
    expect(v.debut?.getUTCHours()).toBe(17)
    expect(v.fin?.getUTCHours()).toBe(18)
    expect(v.meilleur?.hauteur).toBe(30)
  })

  it("un astre qui ne se lève qu'en plein jour n'est pas visible", () => {
    const v = analyserVisibilite([point(16, 10), point(17, 5)], [point(16, 50), point(17, 60)])
    expect(v.visible).toBe(false)
  })

  it("traduit l'azimut en point cardinal", () => {
    expect(direction(0)).toBe("nord")
    expect(direction(359)).toBe("nord")
    expect(direction(92)).toBe("est")
    expect(direction(181)).toBe("sud")
    expect(direction(230)).toBe("sud-ouest")
    expect(direction(250)).toBe("ouest")
  })

  it("reconnaît une Lune croissante aux trois quarts", () => {
    const l = lunePhase([point(16, 30, { phase: 60 }), point(17, 35, { phase: 59 })])
    expect(l?.croissante).toBe(true)
    expect(l?.fraction).toBeCloseTo(0.75, 2)
    expect(nomPhase(l!)).toBe("gibbeuse croissante")
  })
})

describe("lancements", () => {
  it("sépare la fusée et la mission, et traduit le statut", () => {
    const [l] = versLancements({
      results: [
        {
          id: "a",
          name: "Ariane 62 | Metop-SG B1",
          net: "2026-12-20T00:36:00Z",
          status: { abbrev: "Go" },
          net_precision: { abbrev: "MIN" },
          launch_service_provider: { name: "Arianespace" },
          pad: { location: { name: "Guiana Space Centre, French Guiana" } },
          mission: { orbit: { abbrev: "SSO" } },
        },
      ],
    })
    expect(l).toMatchObject({
      fusee: "Ariane 62",
      mission: "Metop-SG B1",
      statut: "Confirmé",
      heurePrecise: true,
      orbite: "orbite héliosynchrone",
    })
  })

  it("signale une charge utile inconnue et une date au mois près", () => {
    const [l] = versLancements({
      results: [
        {
          id: "b",
          name: "Long March 2C | Unknown Payload",
          net: "2026-12-31T00:00:00Z",
          status: { abbrev: "TBD" },
          net_precision: { abbrev: "M" },
        },
      ],
    })
    expect(l.mission).toBe("Charge utile non communiquée")
    expect(l.heurePrecise).toBe(false)
    expect(l.statut).toBe("Date à préciser")
  })
})

describe("aurores", () => {
  const rep = [
    { time_tag: "2026-12-19T06:00:00", kp: 1, observed: "observed" },
    { time_tag: "2026-12-19T09:00:00", kp: 2.67, observed: "estimated" },
    { time_tag: "2026-12-19T12:00:00", kp: 3.33, observed: "predicted" },
    { time_tag: "2026-12-20T03:00:00", kp: 5.33, observed: "predicted" },
    { time_tag: "2026-12-21T12:00:00", kp: 8, observed: "predicted" },
  ]

  it("prend la dernière mesure et le maximum prévu sur 24 heures", () => {
    const a = analyserKp(rep, new Date("2026-12-19T11:00:00Z"))
    expect(a.actuel?.kp).toBe(2.67)
    expect(a.maxPrevu?.kp).toBe(5.33)
  })

  it("suit l'échelle G de la NOAA", () => {
    expect(echelleG(4.67)).toBeNull()
    expect(echelleG(5)).toBe("G1")
    expect(echelleG(7.33)).toBe("G3")
    expect(echelleG(9)).toBe("G5")
  })
})
