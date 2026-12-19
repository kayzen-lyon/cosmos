import type { Metadata } from "next"
import { JsonLd } from "@/components/site/json-ld"
import { absolu, breadcrumbLd, pageMeta } from "@/lib/seo"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import { SceneFrame } from "@/components/scene/scene-frame"
import { PlanetGlobe } from "@/components/scene/scenes"
import { PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { glossaryRehype, readFiche } from "@/lib/content"
import { formatNumber } from "@/lib/units"
import { PLANETS, PLANETS_META, TYPE_LABEL, getPlanet, keyFacts } from "@/lib/planets"
import { searchNasaImages } from "@/lib/nasa-images"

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
  return pageMeta({
    title: `${p.nom} — fiche`,
    description: fiche?.frontmatter.accroche ?? `Chiffres clés et exploration de ${p.nom}.`,
    path: `/planetes/${slug}`,
  })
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
    url: absolu(`/planetes/${slug}`),
    image: absolu(`/textures/${slug}-1k.webp`),
    isPartOf: { "@id": `${absolu("/")}#site` },
    about: { "@type": "Thing", name: p.nom },
  }

  return (
    <PageShell wide>
      <JsonLd data={jsonLd} />
      <JsonLd
        data={breadcrumbLd([
          { nom: "Planètes", path: "/planetes" },
          { nom: p.nom, path: `/planetes/${slug}` },
        ])}
      />
      <nav aria-label="Fil d'Ariane" className="mb-8 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
        <Link href="/planetes" className="hover:text-foreground">
          Planètes
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="text-foreground">
          {p.nom}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow">{fiche?.frontmatter.categorie ?? TYPE_LABEL[p.type]}</p>
          <h1 className="mt-4 text-h1">{p.nom}</h1>
          {fiche && <p className="measure mt-5 text-xl leading-relaxed text-muted-foreground text-pretty">{fiche.frontmatter.accroche}</p>}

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

        <div className="space-y-6 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <figure>
            <SceneFrame
              label={`Globe 3D de ${p.nom}`}
              className="aspect-square rounded-carte border border-hairline shadow-e3"
              fallback={<p>Globe 3D indisponible.</p>}
            >
              <PlanetGlobe slug={slug} obliquite={p.chiffres.obliquite} />
            </SceneFrame>
            <figcaption className="legende">
              Axe incliné selon la NASA Fact Sheet. {texture.legende} Fais-le tourner avec la souris ou le doigt.
            </figcaption>
          </figure>

          <section aria-labelledby="chiffres" className="surface rounded-carte p-6">
            <h2 id="chiffres" className="mb-3 text-3xl">
              Chiffres clés
            </h2>
            <dl className="divide-y divide-[hsl(var(--hairline))] text-sm">
              {keyFacts(p).map((r) => (
                <div key={r.label} className="grid grid-cols-[1fr_auto] gap-x-4 py-2">
                  <dt className="text-muted-foreground">{r.label}</dt>
                  <dd className="text-right font-medium tabular-nums">
                    {r.valeur}
                    {r.detail && <span className="block text-xs font-normal text-muted-foreground">{r.detail}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              Source :{" "}
              <a href={p.source.url} className="lien">
                NASA Planetary Fact Sheet
              </a>
              , relevé le {PLANETS_META.dateExtraction}. {p.source.note}
            </p>
          </section>

          {slug !== "terre" && <ComparaisonTerre p={p} />}
        </div>
      </div>

      {fiche && fiche.frontmatter.missions.length > 0 && (
        <section aria-labelledby="missions" className="mt-12">
          <h2 id="missions" className="mb-4 text-2xl font-semibold">
            Missions marquantes
          </h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fiche.frontmatter.missions.map((m) => (
              <li key={m.nom} className="surface rounded-carte p-5">
                <p className="font-mono text-xs text-accent">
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
                <figure className="group h-full overflow-hidden panel">
                  {/* eslint-disable-next-line @next/next/no-img-element -- image distante affichée sans stockage ni transformation */}
                  <img
                    src={img.apercu}
                    alt={img.titre}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={600}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-sortie group-hover:scale-[1.03]"
                  />
                  <figcaption className="relative border-t border-hairline bg-card p-4 text-xs">
                    <a
                      href={img.page}
                      className="lien font-medium text-foreground"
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

      <nav aria-label="Autres planètes" className="mt-16 grid gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] sm:grid-cols-2">
        {prev ? (
          <Link href={`/planetes/${prev.slug}`} className="group bg-background p-6 transition-colors hover:bg-card">
            <span className="eyebrow">Planète précédente</span>
            <span className="mt-2 flex items-center gap-3 font-display font-bold tracking-tight text-3xl">
              <span aria-hidden className="inline-block transition-transform duration-500 ease-sortie group-hover:-translate-x-1">←</span>
              {prev.nom}
            </span>
          </Link>
        ) : (
          <span className="hidden bg-background sm:block" />
        )}
        {next ? (
          <Link href={`/planetes/${next.slug}`} className="group bg-background p-6 text-right transition-colors hover:bg-card">
            <span className="eyebrow">Planète suivante</span>
            <span className="mt-2 flex items-center justify-end gap-3 font-display font-bold tracking-tight text-3xl">
              {next.nom}
              <span aria-hidden className="fleche inline-block">→</span>
            </span>
          </Link>
        ) : (
          <span className="hidden bg-background sm:block" />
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

type Planete = NonNullable<ReturnType<typeof getPlanet>>

/** La planète face à la Terre, sur trois grandeurs de la fiche NASA : barres à la même échelle, rapport écrit en clair. */
function ComparaisonTerre({ p }: { p: Planete }) {
  const terre = getPlanet("terre")
  if (!terre) return null
  const lignes = [
    { label: "Diamètre", a: p.chiffres.diametre, t: terre.chiffres.diametre },
    { label: "Masse", a: p.chiffres.masse, t: terre.chiffres.masse },
    { label: "Gravité à la surface", a: p.chiffres.gravite, t: terre.chiffres.gravite },
  ].filter((l): l is { label: string; a: number; t: number } => l.a !== null && l.t !== null && l.t > 0)
  if (lignes.length === 0) return null
  return (
    <section aria-labelledby="comparaison-terre" className="surface rounded-carte p-6">
      <h2 id="comparaison-terre" className="mb-4 text-2xl">
        Comparée à la Terre
      </h2>
      <ul className="space-y-4 text-sm">
        {lignes.map((l) => {
          const k = l.a / l.t
          const max = Math.max(l.a, l.t)
          return (
            <li key={l.label}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-muted-foreground">{l.label}</span>
                <span className="font-display font-bold tabular-nums">
                  {k >= 0.995 && k <= 1.005 ? "comme la Terre" : `× ${formatNumber(k, k < 0.1 ? 3 : 2)}`}
                </span>
              </div>
              <div aria-hidden className="mt-2 space-y-1">
                <span className="block h-1.5 rounded-full bg-accent" style={{ width: `${Math.max(1.5, (l.a / max) * 100)}%` }} />
                <span className="block h-1.5 rounded-full bg-foreground/25" style={{ width: `${Math.max(1.5, (l.t / max) * 100)}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-4 flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-1.5 w-3 rounded-full bg-accent" /> {p.nom}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-1.5 w-3 rounded-full bg-foreground/25" /> Terre
        </span>
      </p>
    </section>
  )
}
