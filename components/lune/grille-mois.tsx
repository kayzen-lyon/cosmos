"use client"

import { DisqueLune } from "./disque-lune"
import { estCroissante, NOM_PHASE, nomPhaseLune, type EtatLune, type PhaseLune } from "@/lib/lune"
import { formatNumber } from "@/lib/units"

const JOURS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."]
const heureParis = (iso: string) =>
  new Date(iso).toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).replace(":", " h ")

/** Calendrier d'un mois : la Lune de chaque soir à 21 h (heure de Paris), avec les phases principales du jour. */
export function GrilleMois({
  annee,
  mois,
  etats,
  phases,
}: {
  annee: number
  mois: number
  etats: EtatLune[]
  phases: PhaseLune[]
}) {
  // Premier jour du mois, lundi = 0.
  const decalage = (new Date(Date.UTC(annee, mois - 1, 1)).getUTCDay() + 6) % 7
  const jourParis = (iso: string) => Number(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric" }).format(new Date(iso)))
  const moisParis = (iso: string) => Number(new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", month: "numeric" }).format(new Date(iso)))

  return (
    <div className="overflow-x-auto">
      <ol role="list" className="grid min-w-[36rem] grid-cols-7 gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))]">
        {JOURS.map((j) => (
          <li key={j} aria-hidden className="bg-background py-2 text-center font-mono text-[0.6875rem] uppercase tracking-wider text-muted-foreground">
            {j}
          </li>
        ))}
        {Array.from({ length: decalage }, (_, i) => (
          <li key={`vide-${i}`} aria-hidden className="bg-background/60" />
        ))}
        {etats.map((e, i) => {
          const jour = i + 1
          const phase = phases.find((p) => moisParis(p.date) === mois && jourParis(p.date) === jour)
          const nom = nomPhaseLune(e.fraction, estCroissante(e))
          const date = new Date(Date.UTC(annee, mois - 1, jour)).toLocaleDateString("fr-FR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" })
          return (
            <li key={jour} className={`bg-background p-2 ${phase ? "ring-1 ring-inset ring-accent/60" : ""}`}>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">{jour}</span>
              <DisqueLune
                vue={{ centre: e.centre, anglePole: e.anglePole, soleil: e.soleil }}
                label={`${date} : ${nom.toLowerCase()}, éclairée à ${formatNumber(e.fraction * 100, 0)} %`}
                texture="/textures/lune-1k.webp"
                className="mx-auto mt-1 max-w-[4.5rem]"
              />
              <span className="mt-1 block text-center font-mono text-[0.6875rem] tabular-nums text-muted-foreground">
                {formatNumber(e.fraction * 100, 0)} %
              </span>
              {phase && (
                <span className="mt-0.5 block text-center text-[0.6875rem] font-medium leading-tight text-foreground">
                  {NOM_PHASE[phase.type]}
                  <span className="block font-mono font-normal text-muted-foreground">{heureParis(phase.date)}</span>
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
