import { z } from "zod"

export const KpSchema = z.array(z.object({ time_tag: z.string(), kp: z.number(), observed: z.string() }))

export interface MesureKp {
  date: Date
  kp: number
  prevu: boolean
}

export interface Aurores {
  /** Dernière valeur mesurée (ou estimée) de l'indice Kp planétaire. */
  actuel: MesureKp | null
  /** Valeur la plus forte prévue dans les 24 prochaines heures. */
  maxPrevu: MesureKp | null
  /** Trois jours passés et trois jours à venir, par tranches de 3 heures. */
  serie: MesureKp[]
}

const H24 = 24 * 3600 * 1000

export function analyserKp(rep: z.infer<typeof KpSchema>, maintenant: Date): Aurores {
  const serie = rep
    .map((r) => ({
      // Les dates NOAA sont en temps universel, sans le suffixe « Z ».
      date: new Date(/Z$/.test(r.time_tag) ? r.time_tag : `${r.time_tag}Z`),
      kp: r.kp,
    }))
    // « estimated » désigne une estimation rapide de la NOAA : comptée comme une mesure seulement pour le passé.
    .map((m, i) => ({ ...m, prevu: rep[i].observed === "predicted" || m.date > maintenant }))
  const mesures = serie.filter((m) => !m.prevu && m.date <= maintenant)
  const aVenir = serie.filter(
    (m) => m.prevu && m.date.getTime() + 3 * 3600 * 1000 > maintenant.getTime() && m.date.getTime() < maintenant.getTime() + H24,
  )
  const maxPrevu = aVenir.length ? aVenir.reduce((a, b) => (b.kp > a.kp ? b : a)) : null
  const debut = maintenant.getTime() - 3 * H24
  return {
    actuel: mesures.at(-1) ?? null,
    maxPrevu,
    serie: serie.filter((m) => m.date.getTime() >= debut),
  }
}

/** Heure (0 à 23) à Paris. */
export const heureParis = (d: Date) =>
  Number(
    new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "numeric", hourCycle: "h23" })
      .formatToParts(d)
      .find((p) => p.type === "hour")?.value,
  )

/** Échelle G des tempêtes géomagnétiques de la NOAA : Kp 5 = G1 … Kp 9 = G5. */
export const echelleG = (kp: number) => (kp >= 5 ? `G${Math.min(5, Math.floor(kp) - 4)}` : null)

/** Ce que l'indice Kp veut dire pour un observateur à Lyon (latitude 46° environ). */
export function lectureLyon(kp: number): { niveau: string; texte: string } {
  if (kp >= 8)
    return {
      niveau: "Tempête sévère",
      texte: "Des aurores peuvent être visibles depuis Lyon, basses sur l'horizon nord, loin des lumières de la ville.",
    }
  if (kp >= 7)
    return {
      niveau: "Forte tempête",
      texte: "Aurores possibles dans le nord de la France ; à Lyon, elles restent rares et très basses sur l'horizon nord.",
    }
  if (kp >= 5)
    return { niveau: "Tempête", texte: "Aurores visibles en Scandinavie, en Écosse, parfois dans le nord de l'Allemagne. Pas à Lyon." }
  if (kp >= 4) return { niveau: "Agité", texte: "Aurores au-dessus du cercle polaire. Rien à voir depuis Lyon." }
  return { niveau: "Calme", texte: "Aurores seulement près des pôles. Rien à voir depuis Lyon." }
}

/** Indice Kp observé et prévu par le Space Weather Prediction Center de la NOAA, cache de 30 minutes. */
export async function fetchAurores(maintenant = new Date()): Promise<Aurores | null> {
  try {
    const res = await fetch("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json", {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return null
    const parsed = KpSchema.safeParse(await res.json())
    return parsed.success ? analyserKp(parsed.data, maintenant) : null
  } catch {
    return null
  }
}
