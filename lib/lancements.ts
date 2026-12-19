import { z } from "zod"

const LancementSchema = z.object({
  id: z.string(),
  name: z.string(),
  net: z.string(),
  status: z.object({ abbrev: z.string() }),
  net_precision: z.object({ abbrev: z.string() }).nullable().optional(),
  launch_service_provider: z.object({ name: z.string() }).nullable().optional(),
  pad: z
    .object({ location: z.object({ name: z.string() }) })
    .nullable()
    .optional(),
  mission: z
    .object({ orbit: z.object({ abbrev: z.string() }).nullable().optional() })
    .nullable()
    .optional(),
})
export const LancementsSchema = z.object({ results: z.array(LancementSchema) })

export interface Lancement {
  id: string
  fusee: string
  mission: string
  date: string
  /** La date n'est connue qu'au jour, au mois… : l'heure exacte n'a alors pas de sens. */
  heurePrecise: boolean
  statut: string
  confirme: boolean
  operateur: string
  lieu: string
  orbite: string | null
}

const STATUTS: Record<string, string> = {
  Go: "Confirmé",
  TBC: "À confirmer",
  TBD: "Date à préciser",
  Hold: "Suspendu",
  "In Flight": "En vol",
  Success: "Réussi",
  Failure: "Échec",
  "Partial Failure": "Échec partiel",
}

const ORBITES: Record<string, string> = {
  LEO: "orbite basse",
  SSO: "orbite héliosynchrone",
  GTO: "transfert géostationnaire",
  GEO: "orbite géostationnaire",
  MEO: "orbite moyenne",
  PO: "orbite polaire",
  Lunar: "vers la Lune",
  TLI: "vers la Lune",
  HEO: "orbite très elliptique",
  Sub: "vol suborbital",
}

/** Le nom LL2 suit la forme « Fusée | Mission ». */
export function versLancements(rep: z.infer<typeof LancementsSchema>): Lancement[] {
  return rep.results.map((l) => {
    const [fusee, ...reste] = l.name.split(" | ")
    const mission = reste.join(" | ").trim()
    const precision = l.net_precision?.abbrev
    return {
      id: l.id,
      fusee: fusee.trim(),
      mission: mission && !/^Unknown Payload$/i.test(mission) ? mission : "Charge utile non communiquée",
      date: l.net,
      heurePrecise: !precision || ["SEC", "MIN", "HR"].includes(precision),
      statut: STATUTS[l.status.abbrev] ?? l.status.abbrev,
      confirme: l.status.abbrev === "Go",
      operateur: l.launch_service_provider?.name ?? "Opérateur non communiqué",
      lieu: l.pad?.location.name ?? "Lieu non communiqué",
      orbite: ORBITES[l.mission?.orbit?.abbrev ?? ""] ?? null,
    }
  })
}

/**
 * Prochains lancements orbitaux, toutes agences confondues (Launch Library 2 de The Space Devs).
 * L'offre gratuite autorise 15 requêtes par heure : le cache de 30 minutes en consomme au plus 2.
 */
export async function fetchLancements(): Promise<Lancement[] | null> {
  try {
    const res = await fetch("https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10&mode=normal&hide_recent_previous=true", {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return null
    const parsed = LancementsSchema.safeParse(await res.json())
    return parsed.success ? versLancements(parsed.data) : null
  } catch {
    return null
  }
}
