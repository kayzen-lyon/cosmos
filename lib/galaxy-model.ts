/**
 * Modèle procédural de galaxie (vue d'artiste).
 * Ce n'est PAS une carte : les positions sont tirées au hasard selon des règles simples
 * qui imitent l'allure générale des différents types de galaxies.
 */

export type GalaxyShape = "spirale" | "spirale-barree" | "elliptique" | "irreguliere"

export interface GalaxyParams {
  shape: GalaxyShape
  count: number
  size: number
  radius: number
  branches: number
  spin: number
  randomness: number
  randomnessPower: number
  insideColor: string
  outsideColor: string
  seed?: number
}

export const DEFAULT_GALAXY: GalaxyParams = {
  shape: "spirale",
  count: 100_000,
  size: 0.01,
  radius: 5,
  branches: 4,
  spin: 1,
  randomness: 0.2,
  randomnessPower: 3,
  insideColor: "#ff6030",
  outsideColor: "#1b3984",
}

export const GALAXY_PRESETS: Record<GalaxyShape, { label: string; params: GalaxyParams; description: string }> = {
  spirale: {
    label: "Spirale",
    description: "Un disque aplati avec des bras qui s'enroulent autour d'un bulbe central.",
    params: DEFAULT_GALAXY,
  },
  "spirale-barree": {
    label: "Spirale barrée",
    description: "Les bras partent des extrémités d'une barre d'étoiles qui traverse le centre, comme dans la Voie lactée.",
    params: { ...DEFAULT_GALAXY, shape: "spirale-barree", branches: 2, spin: 1.3, insideColor: "#ffb347", outsideColor: "#2a4fb0" },
  },
  elliptique: {
    label: "Elliptique",
    description: "Un ellipsoïde lisse, sans bras ni disque, surtout peuplé d'étoiles âgées, plus rouges.",
    params: { ...DEFAULT_GALAXY, shape: "elliptique", insideColor: "#ffd9a0", outsideColor: "#b0603a" },
  },
  irreguliere: {
    label: "Irrégulière",
    description: "Pas de forme régulière : des amas d'étoiles jeunes et du gaz répartis de façon désordonnée.",
    params: { ...DEFAULT_GALAXY, shape: "irreguliere", count: 60_000, insideColor: "#9fd8ff", outsideColor: "#6a4cff" },
  },
}

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.replace("#", ""), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** Gaussienne centrée réduite (Box-Muller). */
function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-9)
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function generateGalaxy(p: GalaxyParams): { positions: Float32Array; colors: Float32Array } {
  const rand = mulberry32(p.seed ?? 42)
  const positions = new Float32Array(p.count * 3)
  const colors = new Float32Array(p.count * 3)
  const inside = hexToRgb(p.insideColor)
  const outside = hexToRgb(p.outsideColor)
  const signedPow = () => Math.pow(rand(), p.randomnessPower) * (rand() < 0.5 ? 1 : -1)

  // Pour les irrégulières : quelques amas répartis au hasard.
  const clumps = Array.from({ length: 9 }, () => [
    gaussian(rand) * p.radius * 0.45,
    gaussian(rand) * p.radius * 0.12,
    gaussian(rand) * p.radius * 0.35,
  ])

  for (let i = 0; i < p.count; i++) {
    const i3 = i * 3
    let x = 0
    let y = 0
    let z = 0
    let t = 0 // 0 = centre, 1 = bord (pour la couleur)

    if (p.shape === "elliptique") {
      const r = Math.abs(gaussian(rand)) * p.radius * 0.35
      const theta = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      x = r * Math.sin(phi) * Math.cos(theta)
      y = r * Math.cos(phi) * 0.6
      z = r * Math.sin(phi) * Math.sin(theta) * 0.8
      t = Math.min(r / p.radius, 1)
    } else if (p.shape === "irreguliere") {
      const c = clumps[Math.floor(rand() * clumps.length)]
      const spread = p.radius * 0.22
      x = c[0] + gaussian(rand) * spread
      y = c[1] + gaussian(rand) * spread * 0.4
      z = c[2] + gaussian(rand) * spread
      t = Math.min(Math.hypot(x, z) / p.radius, 1)
    } else {
      const barred = p.shape === "spirale-barree"
      const barLength = barred ? p.radius * 0.3 : 0
      const r = rand() * p.radius
      const branchAngle = ((i % p.branches) / p.branches) * Math.PI * 2
      if (barred && r < barLength) {
        // Étoiles de la barre : alignées le long de l'axe x.
        const along = (rand() * 2 - 1) * barLength
        x = along
        z = gaussian(rand) * barLength * 0.12
        y = gaussian(rand) * barLength * 0.05
      } else {
        const rr = r - barLength
        const spinAngle = rr * p.spin
        const rx = signedPow() * p.randomness * r
        const ry = signedPow() * p.randomness * r * 0.5
        const rz = signedPow() * p.randomness * r
        const startX = barred ? Math.cos(branchAngle) * barLength : 0
        const startZ = 0
        x = startX + Math.cos(branchAngle + spinAngle) * rr + rx
        y = ry
        z = startZ + Math.sin(branchAngle + spinAngle) * rr + rz
      }
      t = r / p.radius
    }

    positions[i3] = x
    positions[i3 + 1] = y
    positions[i3 + 2] = z
    colors[i3] = inside[0] + (outside[0] - inside[0]) * t
    colors[i3 + 1] = inside[1] + (outside[1] - inside[1]) * t
    colors[i3 + 2] = inside[2] + (outside[2] - inside[2]) * t
  }
  return { positions, colors }
}
