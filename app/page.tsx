import Link from "next/link"
import { SiteFooter } from "@/components/site/site-footer"
import { SceneFrame } from "@/components/scene/scene-frame"
import { GalaxyViewer } from "@/components/scene/scenes"
import { ConstellationsFileSchema, ExoplanetsFileSchema, MessierFileSchema, StarsFileSchema } from "@/lib/data-schemas"
import { OUTILS, PARCOURS } from "@/lib/nav"
import { PLANETS } from "@/lib/planets"
import { readPublicData } from "@/lib/public-data"
import { formatNumber } from "@/lib/units"

/** Chiffres comptés dans les fichiers de données au build : aucune valeur écrite à la main. */
function chiffresCles() {
  return [
    { valeur: readPublicData("stars.json", StarsFileSchema).etoiles.length, libelle: "étoiles visibles à l'œil nu", href: "/ciel" },
    { valeur: readPublicData("constellations.json", ConstellationsFileSchema).constellations.length, libelle: "constellations", href: "/ciel" },
    { valeur: readPublicData("exoplanets.json", ExoplanetsFileSchema).planetes.length, libelle: "exoplanètes confirmées", href: "/exoplanetes" },
    { valeur: readPublicData("messier.json", MessierFileSchema).objets.length, libelle: "objets de Messier", href: "/galaxies" },
    { valeur: PLANETS.length, libelle: "fiches de planètes", href: "/planetes" },
  ]
}

function Fleche({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`fleche h-4 w-4 ${className}`}>
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export default function Accueil() {
  const chiffres = chiffresCles()
  return (
    <>
      <main id="contenu">
        {/* Hero : la galaxie occupe tout l'écran, le texte est posé sur un voile qui reste transparent aux clics. */}
        <div className="relative h-dvh min-h-[640px] pt-[var(--header-h)]">
          <SceneFrame
            label="Galaxie spirale en 3D (vue d'artiste)"
            className="h-full"
            fallback={<p>Une galaxie spirale est un disque d&apos;étoiles aux bras enroulés autour d&apos;un bulbe central.</p>}
          >
            <GalaxyViewer />
          </SceneFrame>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,hsl(var(--background)/0.95)_12%,hsl(var(--background)/0.55)_45%,transparent_70%)] lg:bg-[radial-gradient(ellipse_75%_100%_at_0%_50%,hsl(var(--background)/0.95)_15%,hsl(var(--background)/0.6)_50%,transparent_78%)]"
          />

          <div className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+2rem)] lg:top-1/2 lg:-translate-y-1/2">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="pointer-events-auto max-w-2xl space-y-4 sm:space-y-6">
                <p className="eyebrow">Atlas éducatif · données ouvertes et citées</p>
                <h1 className="text-h1">
                  Explorer l&apos;Univers, <em>du plus proche au plus lointain</em>
                </h1>
                <p className="measure leading-relaxed text-foreground/80 max-sm:hidden sm:text-lg">
                  Des planètes à leur vraie position, le ciel étoilé réel, des milliers d&apos;exoplanètes : chaque donnée vient d&apos;une
                  source ouverte et citée.
                </p>
                <div className="flex flex-wrap items-center gap-3 sm:pt-1">
                  <Link href="/systeme-solaire" className="btn-action group">
                    Commencer par le Système solaire
                    <Fleche />
                  </Link>
                  <Link href="/ciel" className="btn-quiet group max-sm:hidden">
                    Voir le ciel étoilé
                  </Link>
                </div>
                <p className="flex max-w-md items-start gap-2.5 border-l border-accent/60 pl-3 text-sm text-muted-foreground">
                  <span>
                    <strong className="font-semibold text-foreground">Vue d&apos;artiste, modèle simplifié</strong> — cette galaxie est
                    générée par ordinateur ; ce n&apos;est pas une carte de la Voie lactée.
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bandeau des chiffres : un repère fort, sans couleur d'action. */}
        <section aria-labelledby="chiffres-titre" className="grain border-y border-hairline bg-[hsl(232_40%_4%)]">
          <h2 id="chiffres-titre" className="sr-only">
            Le site en chiffres
          </h2>
          <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-[hsl(var(--hairline))] lg:grid-cols-5">
            {chiffres.map((c) => (
              <li key={c.libelle} className="bg-[hsl(232_40%_4%)] last:col-span-2 lg:last:col-span-1">
                <Link href={c.href} className="group block px-4 py-8 transition-colors hover:bg-foreground/[0.03] sm:px-6">
                  <span className="block font-serif text-5xl tabular-nums tracking-tight sm:text-6xl">{formatNumber(c.valeur, 0)}</span>
                  <span className="mt-2 block text-sm text-muted-foreground group-hover:text-foreground">{c.libelle}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="parcours-titre" className="bg-starfield grain">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-20">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start">
              <p className="eyebrow mb-4">Du proche au lointain</p>
              <h2 id="parcours-titre" className="text-h2">
                Le parcours
              </h2>
              <p className="measure mt-5 leading-relaxed text-muted-foreground">
                Sept étapes, de notre voisinage immédiat jusqu&apos;aux limites de l&apos;Univers observable. Tu peux les suivre dans
                l&apos;ordre ou piocher.
              </p>
            </div>

            <ol className="border-t border-hairline">
              {PARCOURS.map((p, i) => (
                <li key={p.href} className="border-b border-hairline">
                  <Link
                    href={p.href}
                    className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-x-4 py-6 transition-colors sm:grid-cols-[4.5rem_1fr_auto] sm:py-7"
                  >
                    <span className="font-mono text-xs text-muted-foreground transition-colors group-hover:text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block font-serif text-3xl leading-tight tracking-tight sm:text-4xl">{p.titre}</span>
                      <span className="mt-1.5 block text-muted-foreground">{p.description}</span>
                    </span>
                    <Fleche className="self-center text-muted-foreground transition-colors group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="outils-titre" className="border-t border-hairline">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
            <div className="mb-10">
              <p className="eyebrow mb-4">À côté du parcours</p>
              <h2 id="outils-titre" className="text-h2">
                Et aussi
              </h2>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] sm:grid-cols-2 lg:grid-cols-5">
              {OUTILS.map((p) => (
                <li key={p.href} className="bg-background sm:last:col-span-2 lg:last:col-span-1">
                  <Link href={p.href} className="group flex h-full flex-col justify-between gap-6 p-6 transition-colors hover:bg-card">
                    <span>
                      <span className="block font-display text-lg font-semibold">{p.titre}</span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">{p.description}</span>
                    </span>
                    <Fleche className="text-muted-foreground transition-colors group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
