import Link from "next/link"
import { SiteFooter } from "@/components/site/site-footer"
import { SceneFrame } from "@/components/scene/scene-frame"
import { GalaxyViewer } from "@/components/scene/scenes"
import { OUTILS, PARCOURS } from "@/lib/nav"

export default function Accueil() {
  return (
    <>
      <main id="contenu">
        <div className="relative h-dvh pt-[var(--header-h)]">
          <SceneFrame
            label="Galaxie spirale en 3D (vue d'artiste)"
            className="h-full"
            fallback={<p>Une galaxie spirale est un disque d&apos;étoiles aux bras enroulés autour d&apos;un bulbe central.</p>}
          >
            <GalaxyViewer />
          </SceneFrame>

          <div className="pointer-events-none absolute left-4 right-4 top-[calc(var(--header-h)+1rem)] sm:left-6">
            <div className="pointer-events-auto max-w-lg space-y-3 rounded-xl border border-border/60 bg-background/70 p-5 backdrop-blur-md">
              <h1 className="text-3xl font-semibold sm:text-4xl">Explorer l&apos;Univers, du plus proche au plus lointain</h1>
              <p className="text-muted-foreground">
                Des planètes à leur vraie position, le ciel étoilé réel, des milliers d&apos;exoplanètes : chaque donnée vient d&apos;une source
                ouverte et citée.
              </p>
              <p className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-sm">
                <strong>Vue d&apos;artiste, modèle simplifié</strong> — cette galaxie est générée par ordinateur ; ce n&apos;est pas une carte de
                la Voie lactée.
              </p>
              <Link
                href="/systeme-solaire"
                className="inline-flex items-center rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Commencer par le Système solaire →
              </Link>
            </div>
          </div>
        </div>

        <section aria-labelledby="parcours-titre" className="bg-starfield">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <h2 id="parcours-titre" className="mb-2 text-3xl font-semibold">
              Le parcours
            </h2>
            <p className="mb-8 max-w-2xl text-muted-foreground">
              Sept étapes, de notre voisinage immédiat jusqu&apos;aux limites de l&apos;Univers observable. Tu peux les suivre dans l&apos;ordre
              ou piocher.
            </p>
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PARCOURS.map((p, i) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    className="group block h-full rounded-xl border border-border bg-card/70 p-5 transition-colors hover:border-primary/60"
                  >
                    <span className="font-mono text-xs text-primary">Étape {String(i + 1).padStart(2, "0")}</span>
                    <span className="mt-1 block font-display text-xl font-semibold group-hover:text-primary">{p.titre}</span>
                    <span className="mt-2 block text-sm text-muted-foreground">{p.description}</span>
                  </Link>
                </li>
              ))}
            </ol>

            <h2 className="mb-4 mt-14 text-2xl font-semibold">Et aussi</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {OUTILS.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="block h-full rounded-xl border border-border p-5 hover:border-accent/60">
                    <span className="block font-semibold">{p.titre}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{p.description}</span>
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
