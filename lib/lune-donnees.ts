import { fetchEtatsLune, fetchJourLune, fetchPhases, type EtatLune, type JourLune, type PhaseLune } from "./lune"

export interface DonneesLune {
  etat: EtatLune
  jour: JourLune | null
  /** Dernière nouvelle lune avant la date, pour l'âge de la Lune. */
  derniereNouvelle: string | null
  /** Les quatre phases principales qui suivent la date. */
  prochaines: PhaseLune[]
}

/** Jour civil à Paris (« AAAA-MM-JJ ») d'un instant. */
export const jourParis = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(d)

/** Tout ce qu'affiche la page de la Lune pour un instant donné, ou null si l'IMCCE ne répond pas. */
export async function donneesLune(date: Date): Promise<DonneesLune | null> {
  const avant = new Date(date.getTime() - 32 * 86400000)
  const [etats, jour, phases] = await Promise.all([fetchEtatsLune(date, 1, "1d"), fetchJourLune(jourParis(date)), fetchPhases(avant, 12)])
  if (!etats) return null
  const t = date.getTime()
  const nouvelles = (phases ?? []).filter((p) => p.type === "nouvelle" && new Date(p.date).getTime() <= t)
  return {
    etat: etats[0],
    jour,
    derniereNouvelle: nouvelles.at(-1)?.date ?? null,
    prochaines: (phases ?? []).filter((p) => new Date(p.date).getTime() > t).slice(0, 4),
  }
}
