import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PHASE_PRODUCTION_BUILD } from "next/constants"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { apodPageUrl, fetchApod } from "@/lib/apod"

export const metadata: Metadata = pageMeta({
  title: "Image du jour",
  description:
    "L'image astronomique du jour (APOD), avec son crédit et un lien vers la page d'origine.",
  path: "/image-du-jour",
})

export const revalidate = 86400

export default async function ImageDuJourPage() {
  const apod = await fetchApod()
  // Après la mise en ligne, un échec de l'API lève une erreur : la version précédente de la page reste alors servie
  // au lieu d'être remplacée par un message d'indisponibilité pour toute la durée du cache.
  if (!apod && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw new Error("Service APOD indisponible")

  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Image du jour", path: "/image-du-jour" }])} />
      <PageHeader surtitre="Outil" titre="Image du jour">
        Chaque jour depuis 1995, le site Astronomy Picture of the Day présente une image ou une vidéo commentée par des astronomes.
      </PageHeader>

      {!apod ? (
        <p role="status" className="encadre">
          L&apos;image du jour n&apos;est pas disponible pour le moment.{" "}
          <a href="https://apod.nasa.gov/" className="lien" rel="noopener noreferrer" target="_blank">
            Voir directement le site APOD
          </a>
          .
        </p>
      ) : (
        <article className="space-y-6">
          <figure className="overflow-hidden panel">
            {apod.media_type === "image" && apod.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={apod.url}
                alt={apod.title}
                className="max-h-[78dvh] w-full bg-black object-contain"
                lang="en"
                fetchPriority="high"
                decoding="async"
              />
            ) : (
              <div className="p-6">
                {apod.thumbnail_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={apod.thumbnail_url} alt={apod.title} className="mb-4 w-full rounded-md object-contain" lang="en" />
                )}
                <p>
                  Aujourd&apos;hui, c&apos;est une vidéo ou une animation.{" "}
                  <a
                    href={apod.url ?? apodPageUrl(apod.date)}
                    className="lien"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    La regarder sur son site d&apos;origine
                  </a>
                  .
                </p>
              </div>
            )}
            <figcaption className="flex flex-col gap-2 border-t border-hairline p-5 text-sm sm:flex-row sm:items-end sm:justify-between sm:gap-8">
              <div className="space-y-1">
              <p className="font-display font-bold tracking-tight text-3xl leading-tight" lang="en">
                {apod.title}
              </p>
              {apod.media_type === "image" && apod.hdurl && (
                <a href={apod.hdurl} className="lien inline-block text-sm" rel="noopener noreferrer" target="_blank">
                  Ouvrir en haute définition ↗
                </a>
              )}
              </div>
              <p className="shrink-0 font-mono text-xs text-muted-foreground sm:text-right">
                {new Date(`${apod.date}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })} ·{" "}
                {apod.copyright ? <>Crédit et droits : © {apod.copyright.trim()}</> : <>Aucun copyright indiqué par APOD</>}
              </p>
            </figcaption>
          </figure>
          <section aria-labelledby="explication" className="grid gap-4 border-t border-hairline pt-8 md:grid-cols-[14rem_1fr]">
            <div>
              <p className="eyebrow mb-2">Texte original en anglais</p>
              <h2 id="explication" className="text-2xl">
                Explication
              </h2>
            </div>
            <div>
            <p lang="en" className="measure text-lg leading-relaxed text-foreground/85">
              {apod.explanation}
            </p>
            <p className="mt-3 text-sm">
              <a href={apodPageUrl(apod.date)} className="lien" rel="noopener noreferrer" target="_blank">
                Page d&apos;origine sur apod.nasa.gov
              </a>
            </p>
            </div>
          </section>
          <p className="legende">
            L&apos;image est affichée depuis son adresse d&apos;origine : ce site ne la copie ni ne la stocke. Elle appartient à son auteur.
          </p>
        </article>
      )}

      <PageSources ids={["nasa-apod"]} />
    </PageShell>
  )
}
