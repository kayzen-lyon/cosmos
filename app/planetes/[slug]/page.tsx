import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import { SceneFrame } from "@/components/scene/scene-frame"
import { PlanetGlobe } from "@/components/scene/scenes"
import { PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { glossaryRehype, readFiche } from "@/lib/content"
import { PLANETS, PLANETS_META, TYPE_LABEL, getPlanet, keyFacts } from "@/lib/planets"
import { searchNasaImages } from "@/lib/nasa-images"
import { SITE } from "@/lib/nav"

// Fiches figées au build : leur texte est lu sur disque, ce qui est impossible dans un Worker Cloudflare.

const TEXTURES: Record<string, { legende: string; source: string }> = {
  defaut: { legende: "Texture : Solar System Scope (CC BY 4.0).", source: "solar-system-scope" },
  pluton: {
    legende:
      "Carte réelle assemblée à partir des images de la sonde New Horizons (NASA / JHUAPL / SwRI / LPI, via l'USGS), en niveaux de gris. La zone noire au sud n'a pas pu être photographiée : elle était plongée dans la nuit polaire lors du survol de 2015.",
    source: "usgs-pluton",
  },
  ceres: {
    legende: "Carte réelle assemblée à partir des images de la sonde Dawn (NASA/JPL-Caltech/UCLA/MPS/DLR/IDA, via l'USGS), en niveaux de gris.",
    source: "usgs-ceres",
  },
}
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return PLANETS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = getPlanet(slug)
  const fiche = readFiche(slug)
  if (!p) return {}
  return { title: `${p.nom} — fiche`, description: fiche?.frontmatter.accroche ?? `Chiffres clés et exploration de ${p.nom}.` }
}

export default async function PlanetePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = getPlanet(slug)
  if (!p) notFound()
  const fiche = readFiche(slug)
  const images = await searchNasaImages(p.nomAnglais)
  const idx = PLANETS.findIndex((x) => x.slug === slug)
  const prev = PLANETS[idx - 1]
  const next = PLANETS[idx + 1]
  // Pluton et Cérès : vraies mosaïques des sondes (USGS) ; les autres : Solar System Scope.
  const texture = TEXTURES[slug] ?? TEXTURES.defaut

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: `${p.nom} — fiche`,
    inLanguage: "fr",
    educationalLevel: "Collège",
    learningResourceType: "Fiche documentaire",
    url: `${SITE.url}/planetes/${slug}`,
    about: { "@type": "Thing", name: p.nom },
  }

  return (
    <PageShell wide>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Fil d'Ariane" className="mb-4 text-sm text-muted-foreground">
        <Link href="/planetes" className="hover:text-foreground">
          Planètes
        </Link>{" "}
        / <span aria-current="page">{p.nom}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{fiche?.frontmatter.categorie ?? TYPE_LABEL[p.type]}</p>
          <h1 className="mt-2 text-5xl font-semibold">{p.nom}</h1>
          {fiche && <p className="mt-4 text-xl text-muted-foreground text-pretty">{fiche.frontmatter.accroche}</p>}

          <div className="mt-6">
            {fiche ? (
              <article className="prose-cosmos">
                <MDXRemote source={fiche.body} options={{ mdxOptions: { rehypePlugins: [glossaryRehype] } }} />
              </article>
            ) : (
              <p className="text-muted-foreground">Texte de la fiche : donnée non disponible pour le moment.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <figure>
            <SceneFrame
              label={`Globe 3D de ${p.nom}`}
              className="aspect-square rounded-xl border border-border"
              fallback={<p>Globe 3D indisponible.</p>}
            >
              <PlanetGlobe slug={slug} obliquite={p.chiffres.obliquite} />
            </SceneFrame>
            <figcaption className="mt-2 text-xs text-muted-foreground">
              Axe incliné selon la NASA Fact Sheet. {texture.legende} Fais-le tourner avec la souris ou le doigt.
            </figcaption>
          </figure>

          <section aria-labelledby="chiffres" className="rounded-xl border border-border bg-card/70 p-5">
            <h2 id="chiffres" className="mb-3 text-xl font-semibold">
              Chiffres clés
            </h2>
            <dl className="divide-y divide-border text-sm">
              {keyFacts(p).map((r) => (
                <div key={r.label} className="grid grid-cols-[1fr_auto] gap-x-4 py-2">
                  <dt className="text-muted-foreground">{r.label}</dt>
                  <dd className="text-right font-medium">
                    {r.valeur}
                    {r.detail && <span className="block text-xs font-normal text-muted-foreground">{r.detail}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              Source :{" "}
              <a href={p.source.url} className="underline">
                NASA Planetary Fact Sheet
              </a>
              , relevé le {PLANETS_META.dateExtraction}. {p.source.note}
            </p>
          </section>
        </div>
      </div>

      {fiche && fiche.frontmatter.missions.length > 0 && (
        <section aria-labelledby="missions" className="mt-12">
          <h2 id="missions" className="mb-4 text-2xl font-semibold">
            Missions marquantes
          </h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fiche.frontmatter.missions.map((m) => (
              <li key={m.nom} className="rounded-xl border border-border bg-card/60 p-4">
                <p className="font-mono text-xs text-primary">
                  {m.annee} · {m.agence}
                </p>
                <p className="font-display text-lg font-semibold">{m.nom}</p>
                <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="galerie" className="mt-12">
        <h2 id="galerie" className="mb-1 text-2xl font-semibold">
          Images de la NASA
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Sélection automatique dans la NASA Image and Video Library (titres originaux en anglais). Les images sont affichées depuis le site
          de la NASA, avec le crédit fourni pour chacune.
        </p>
        {images === null ? (
          <p className="text-muted-foreground">Galerie momentanément indisponible (le service de la NASA n&apos;a pas répondu).</p>
        ) : images.length === 0 ? (
          <p className="text-muted-foreground">Aucune image correspondante : donnée non disponible.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img) => (
              <li key={img.id}>
                <figure className="overflow-hidden rounded-xl border border-border bg-card/60">
                  {/* eslint-disable-next-line @next/next/no-img-element -- image distante affichée sans stockage ni transformation */}
                  <img src={img.apercu} alt={img.titre} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <figcaption className="p-3 text-xs">
                    <a
                      href={img.page}
                      className="font-medium text-foreground underline underline-offset-4"
                      rel="noopener noreferrer"
                      target="_blank"
                      lang="en"
                    >
                      {img.titre}
                    </a>
                    <span className="mt-1 block text-muted-foreground">
                      Crédit : {img.credit}
                      {img.annee ? ` · ${img.annee}` : ""}
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </section>

      <nav aria-label="Autres planètes" className="mt-12 flex justify-between gap-4 text-sm">
        {prev ? (
          <Link href={`/planetes/${prev.slug}`} className="rounded-md border border-border px-4 py-2 hover:border-primary/60">
            ← {prev.nom}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/planetes/${next.slug}`} className="rounded-md border border-border px-4 py-2 hover:border-primary/60">
            {next.nom} →
          </Link>
        )}
      </nav>

      <PageSources
        ids={[
          ...new Set([...(fiche?.frontmatter.sources ?? []), "nasa-factsheet", "nasa-images", texture.source]),
        ]}
      />
    </PageShell>
  )
}
