import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PHASE_PRODUCTION_BUILD } from "next/constants"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { fetchPassages } from "@/lib/neows"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Astéroïdes proches de la Terre",
  description:
    "Les astéroïdes qui passent près de la Terre dans les sept prochains jours, d'après le service NeoWs de la NASA.",
  path: "/asteroides",
})

export const revalidate = 21600

const dateFr = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" })

export default async function AsteroidesPage() {
  const res = await fetchPassages()
  // Après la mise en ligne, un échec de l'API lève une erreur : la version précédente de la page reste alors servie
  // au lieu d'être remplacée par un message d'indisponibilité pour toute la durée du cache.
  if (!res && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw new Error("Service NeoWs indisponible")
  const distanceMax = res ? Math.max(1, ...res.passages.map((p) => p.distanceLunaire)) : 1

  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Astéroïdes proches", path: "/asteroides" }])} />
      <PageHeader surtitre="Outil" titre="Astéroïdes proches de la Terre">
        Chaque jour, des astéroïdes croisent la route de la Terre, presque toujours très loin d&apos;elle. Voici ceux que la NASA a recensés
        pour les sept prochains jours.
      </PageHeader>

      {!res ? (
        <p role="status" className="encadre">
          Les données ne sont pas disponibles pour le moment (service NeoWs injoignable). Réessaie plus tard.
        </p>
      ) : (
        <>
          <p className="measure mb-6 text-sm leading-relaxed text-muted-foreground">
            Du {dateFr(res.debut)} au {dateFr(res.fin)} : {res.passages.length} passages, du plus proche au plus lointain. Distance lunaire
            : 1 = la distance moyenne entre la Terre et la Lune. Heures en temps universel (UTC).
          </p>
          <div className="cadre-tableau">
            <table className="tableau">
              <caption className="sr-only">Passages d&apos;astéroïdes près de la Terre dans les sept prochains jours</caption>
              <thead>
                <tr>
                  <th scope="col" className="p-2">
                    Astéroïde
                  </th>
                  <th scope="col" className="p-2">
                    Date
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Distance
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Diamètre estimé
                  </th>
                  <th scope="col" className="p-2 text-right">
                    Vitesse
                  </th>
                </tr>
              </thead>
              <tbody>
                {res.passages.map((p) => (
                  <tr key={`${p.id}-${p.date}`}>
                    <th scope="row" className="p-2 text-left font-medium">
                      <a href={p.sbdb} className="lien" rel="noopener noreferrer" target="_blank">
                        {p.nom}
                      </a>
                      {p.dangereux && (
                        <span className="ml-2 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-foreground/20 px-2 py-0.5 align-middle text-[0.6875rem] font-normal text-foreground/90">
                          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-foreground/70" />
                          potentiellement dangereux*
                        </span>
                      )}
                    </th>
                    <td className="p-2 whitespace-nowrap">
                      {dateFr(p.date)}
                      {p.heure && <span className="ml-1 text-xs text-muted-foreground">{p.heure}</span>}
                    </td>
                    <td className="p-2 text-right font-mono">
                      {formatNumber(p.distanceLunaire, 1)} d. l.
                      <span className="block text-xs text-muted-foreground">{formatNumber(p.distanceKm / 1e6, 2)} M km</span>
                      {/* Jauge de distance, relative au passage le plus lointain de la semaine. */}
                      <span aria-hidden className="ml-auto mt-1.5 block h-1 w-24 overflow-hidden rounded-full bg-foreground/10">
                        <span
                          className="block h-full rounded-full bg-accent/70"
                          style={{ width: `${Math.max(3, (p.distanceLunaire / distanceMax) * 100)}%` }}
                        />
                      </span>
                    </td>
                    <td className="p-2 text-right font-mono">
                      {formatNumber(p.diametreMin, 0)}–{formatNumber(p.diametreMax, 0)} m
                    </td>
                    <td className="p-2 text-right font-mono">{formatNumber(p.vitesseKmS, 1)} km/s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <section className="prose-cosmos mt-12 max-w-3xl space-y-3 text-[0.9375rem]" aria-labelledby="lire">
        <h2 id="lire" className="text-xl font-semibold">
          Bien lire ce tableau
        </h2>
        <p>
          Le diamètre est une <strong>estimation</strong> : il est déduit de l&apos;éclat de l&apos;astéroïde, d&apos;où une fourchette.
        </p>
        <p>
          * « Potentiellement dangereux » est une catégorie définie par le CNEOS de la NASA : l&apos;orbite de l&apos;astéroïde peut passer
          à 0,05 unité astronomique de celle de la Terre ou moins (environ 7,5 millions de km), et il mesure probablement plus de 140 m
          environ. Ce classement sert à surveiller ces objets ; il ne veut pas dire qu&apos;une collision est prévue.
        </p>
        <p>Chaque nom mène à la fiche officielle de l&apos;astéroïde dans la base de données du JPL (en anglais).</p>
      </section>

      <PageSources
        ids={["nasa-neows", "jpl-sbdb", "cneos-groupes", "nasa-asteroides"]}
        note="Données mises à jour au plus toutes les 6 heures."
      />
    </PageShell>
  )
}
