import { describe, expect, it } from "vitest"
import {
  appliquer,
  decalageParis,
  estCroissante,
  fetchEtatsLune,
  fetchJourLune,
  fetchPhases,
  lon180,
  nomPhaseLune,
  orientation,
  versEtats,
  versJour,
  versPhases,
  versPoint,
  versVecteur,
} from "./lune"
import { SITES_ALUNISSAGE, ECLIPSES } from "./lune-reperes"

const proche = (a: number[], b: number[], eps = 1e-9) => a.every((v, i) => Math.abs(v - b[i]) < eps)

describe("géométrie de la Lune", () => {
  it("convertit un point en vecteur et retour", () => {
    for (const p of [
      { lon: 0, lat: 0 },
      { lon: 59, lat: 17 },
      { lon: -120, lat: -45 },
    ]) {
      const q = versPoint(versVecteur(p))
      expect(q.lon).toBeCloseTo(p.lon, 9)
      expect(q.lat).toBeCloseTo(p.lat, 9)
    }
  })

  it("place le point central face à l'observateur et l'est lunaire à droite", () => {
    const R = orientation({ lon: 0, lat: 0 }, 0)
    expect(proche(appliquer(R, versVecteur({ lon: 0, lat: 0 })), [0, 0, 1])).toBe(true)
    expect(proche(appliquer(R, versVecteur({ lon: 90, lat: 0 })), [1, 0, 0])).toBe(true)
    expect(proche(appliquer(R, versVecteur({ lon: 0, lat: 90 })), [0, 1, 0])).toBe(true)
  })

  it("incline le pôle nord vers l'est du ciel (à gauche) quand l'angle du pôle est positif", () => {
    const [x, y] = appliquer(orientation({ lon: 0, lat: 0 }, 20), versVecteur({ lon: 0, lat: 90 }))
    expect(x).toBeCloseTo(-Math.sin((20 * Math.PI) / 180), 9)
    expect(y).toBeCloseTo(Math.cos((20 * Math.PI) / 180), 9)
  })

  it("suit la libration : le point central choisi vient au centre", () => {
    const c = { lon: -7.1, lat: -5.6 }
    expect(proche(appliquer(orientation(c, 339.5), versVecteur(c)), [0, 0, 1])).toBe(true)
  })

  it("ramène les longitudes entre -180 et 180", () => {
    expect(lon180(352.87)).toBeCloseTo(-7.13, 9)
    expect(lon180(-190)).toBeCloseTo(170, 9)
  })
})

describe("lecture des services", () => {
  // Valeurs réelles de l'IMCCE pour le 19 décembre 2026 à 19 h UTC vu de Lyon.
  const miriade = {
    data: [
      {
        Date: "2026-12-19T19:00:00.000",
        "SEP long": 352.87488534752254,
        "SEP lat": -5.594344071468012,
        "SSP long": 51.67269017809254,
        "SSP lat": -1.2871338549594227,
        NP: 339.54777207583015,
        Phase: 58.825118797108324,
        "App. Radius": 971.6576416480741,
        Dobs: 0.0024653753834131776,
        "V Mag": -10.916095104622551,
      },
    ],
  }

  it("interprète les éphémérides physiques de l'IMCCE", () => {
    const [e] = versEtats(miriade)
    expect(e.date).toBe("2026-12-19T19:00:00.000Z")
    expect(e.centre.lon).toBeCloseTo(-7.125, 2)
    // L'USNO donne 73 % éclairée ce jour-là, gibbeuse croissante.
    expect(Math.round(e.fraction * 100)).toBe(76)
    expect(estCroissante(e)).toBe(true)
    expect(nomPhaseLune(e.fraction, estCroissante(e))).toBe("Gibbeuse croissante")
    expect(e.distanceKm).toBeGreaterThan(356_000)
    expect(e.distanceKm).toBeLessThan(407_000)
  })

  it("interprète les phases et la journée de l'USNO", () => {
    const phases = versPhases({
      phasedata: [
        { year: 2026, month: 12, day: 24, time: "01:28", phase: "Full Moon" },
        { year: 2026, month: 12, day: 30, time: "18:59", phase: "Last Quarter" },
      ],
    })
    expect(phases).toEqual([
      { type: "pleine", date: "2026-12-24T01:28:00.000Z" },
      { type: "dernier-quartier", date: "2026-12-30T18:59:00.000Z" },
    ])
    const jour = versJour({
      properties: {
        data: {
          moondata: [
            { phen: "Set", time: "02:42" },
            { phen: "Rise", time: "13:16" },
            { phen: "Upper Transit", time: "20:30" },
          ],
        },
      },
    })
    expect(jour).toEqual({ lever: "13:16", passage: "20:30", coucher: "02:42" })
  })

  it("connaît le décalage horaire de Paris en hiver et en été", () => {
    expect(decalageParis(new Date("2026-12-19T12:00:00Z"))).toBe(1)
    expect(decalageParis(new Date("2026-07-14T12:00:00Z"))).toBe(2)
  })

  it("nomme les phases", () => {
    expect(nomPhaseLune(0.005, true)).toBe("Nouvelle lune")
    expect(nomPhaseLune(0.25, true)).toBe("Premier croissant")
    expect(nomPhaseLune(0.5, false)).toBe("Dernier quartier")
    expect(nomPhaseLune(0.995, false)).toBe("Pleine lune")
  })
})

describe("repères fixes", () => {
  it("garde des coordonnées valides et des dates triées", () => {
    for (const s of SITES_ALUNISSAGE) {
      expect(Math.abs(s.lat)).toBeLessThanOrEqual(90)
      expect(Math.abs(s.lon)).toBeLessThanOrEqual(180)
    }
    const dates = SITES_ALUNISSAGE.map((s) => s.date)
    expect([...dates].sort()).toEqual(dates)
    const eclipses = ECLIPSES.map((e) => e.maximum)
    expect([...eclipses].sort()).toEqual(eclipses)
  })
})

// Contrôle croisé IMCCE / USNO sur les services réels : LUNE_RESEAU=1 pnpm vitest run lib/lune.test.ts
describe.runIf(process.env.LUNE_RESEAU === "1")("accord IMCCE et USNO (réseau)", () => {
  it("l'IMCCE trouve la Lune pleine, nouvelle ou en quartier aux instants donnés par l'USNO", async () => {
    const phases = await fetchPhases(new Date("2026-12-01"), 8)
    expect(phases?.length).toBe(8)
    for (const p of phases!) {
      const [e] = (await fetchEtatsLune(new Date(p.date)))!
      const attendu = { nouvelle: 0, "premier-quartier": 0.5, pleine: 1, "dernier-quartier": 0.5 }[p.type]
      // Les phases sont définies par les longitudes géocentriques : vu de Lyon, l'écart reste de l'ordre du pour cent.
      expect(Math.abs(e.fraction - attendu)).toBeLessThan(0.02)
    }
  }, 60_000)

  it("le lever de la Lune de l'USNO tombe à 2 minutes près sur la hauteur calculée par l'IMCCE", async () => {
    const jour = await fetchJourLune("2026-12-19")
    expect(jour?.lever).toBe("13:16")
    const res = await fetch(
      "https://ssp.imcce.fr/webservices/miriade/api/ephemcc.php?-name=s:Moon&-ep=2026-12-19T12:12:00&-nbd=9&-step=1m&-observer=45.758,4.832,170&-tcoor=5&-mime=json&-from=Kosmos",
    )
    const d = (await res.json()).data as { Date: string; H: number }[]
    // Lever : bord supérieur à l'horizon, réfraction comprise (hauteur du centre ≈ -0,833° à 0,3° près selon la parallaxe).
    const i = d.findIndex((l) => l.H > -0.833)
    expect(i).toBeGreaterThanOrEqual(2)
    expect(i).toBeLessThanOrEqual(6)
  }, 60_000)
})
