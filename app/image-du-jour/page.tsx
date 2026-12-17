import type { Metadata } from "next"
import { PHASE_PRODUCTION_BUILD } from "next/constants"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { apodPageUrl, fetchApod } from "@/lib/apod"

export const metadata: Metadata = {
  title: "Image du jour",
  description: "L'image astronomique du jour (APOD), avec son crédit et un lien vers la page d'origine.",
}

export const revalidate = 86400

export default async function ImageDuJourPage() {
  const apod = await fetchApod()
  // Après la mise en ligne, un échec de l'API lève une erreur : la version précédente de la page reste alors servie
  // au lieu d'être remplacée par un message d'indisponibilité pour toute la durée du cache.
  if (!apod && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw new Error("Service APOD indisponible")

  return (
    <PageShell>
      <PageHeader surtitre="Outil" titre="Image du jour">
        Chaque jour depuis 1995, le site Astronomy Picture of the Day présente une image ou une vidéo commentée par des astronomes.
      </PageHeader>

      {!apod ? (
        <p role="status" className="rounded-xl border border-border bg-card/60 p-5">
          L&apos;image du jour n&apos;est pas disponible pour le moment.{" "}
          <a href="https://apod.nasa.gov/" className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
            Voir directement le site APOD
          </a>
          .
        </p>
      ) : (
        <article className="space-y-4">
          <figure className="overflow-hidden rounded-xl border border-border bg-card">
            {apod.media_type === "image" && apod.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={apod.url} alt={apod.title} className="max-h-[75dvh] w-full object-contain" lang="en" />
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
                    className="underline underline-offset-2"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    La regarder sur son site d&apos;origine
                  </a>
                  .
                </p>
              </div>
            )}
            <figcaption className="space-y-1 p-4 text-sm">
              <p className="text-lg font-semibold" lang="en">
                {apod.title}
              </p>
              <p className="text-muted-foreground">
                {new Date(`${apod.date}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })} ·{" "}
                {apod.copyright ? <>Crédit et droits : © {apod.copyright.trim()}</> : <>Aucun copyright indiqué par APOD</>}
              </p>
            </figcaption>
          </figure>
          <section aria-labelledby="explication" className="rounded-xl border border-border bg-card/60 p-5">
            <h2 id="explication" className="mb-2 text-xl font-semibold">
              Explication (texte original en anglais)
            </h2>
            <p lang="en" className="text-muted-foreground">
              {apod.explanation}
            </p>
            <p className="mt-3 text-sm">
              <a href={apodPageUrl(apod.date)} className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
                Page d&apos;origine sur apod.nasa.gov
              </a>
            </p>
          </section>
          <p className="text-xs text-muted-foreground">
            L&apos;image est affichée depuis son adresse d&apos;origine : ce site ne la copie ni ne la stocke. Elle appartient à son auteur.
          </p>
        </article>
      )}

      <PageSources ids={["nasa-apod"]} />
    </PageShell>
  )
}
