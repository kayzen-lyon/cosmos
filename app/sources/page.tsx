import type { Metadata } from "next"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { CATEGORIES, SOURCES, type Source } from "@/lib/sources"

export const metadata: Metadata = pageMeta({
  title: "Sources et licences",
  description:
    "Toutes les données, images, textes et bibliothèques utilisés par le site, avec leur auteur, leur licence et l'usage qui en est fait.",
  path: "/sources",
})

const ORDRE: Source["categorie"][] = ["donnees", "images", "textes", "bibliotheque"]

export default function SourcesPage() {
  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Sources", path: "/sources" }])} />
      <PageHeader surtitre="Outil" titre="Sources et licences">
        Chaque chiffre, chaque image et chaque texte de ce site vient d&apos;une source ouverte et citée. Voici la liste complète (
        {SOURCES.length} sources), avec la licence et la façon dont nous l&apos;utilisons.
      </PageHeader>

      <div className="encadre mb-10 text-muted-foreground">
        Kosmos est un site éducatif indépendant. Il n&apos;est ni affilié à la NASA, à l&apos;ESA ou aux autres organismes cités, ni
        approuvé par eux. Les fichiers de données dérivés (public/data) sont diffusés sous la même licence que leur source.
      </div>

      <nav aria-label="Catégories" className="mb-12 flex flex-wrap gap-2 text-sm">
        {ORDRE.map((c) => (
          <a key={c} href={`#${c}`} className="pastille">
            {CATEGORIES[c]}
            <span className="ml-2 font-mono text-xs text-muted-foreground">{SOURCES.filter((s) => s.categorie === c).length}</span>
          </a>
        ))}
      </nav>

      <div className="space-y-16">
        {ORDRE.map((c) => {
          const liste = SOURCES.filter((s) => s.categorie === c).sort((a, b) => a.titre.localeCompare(b.titre, "fr"))
          return (
            <section key={c} id={c} aria-labelledby={`h-${c}`} className="scroll-mt-28">
              <h2 id={`h-${c}`} className="mb-6 flex items-baseline gap-3 border-b border-hairline pb-3 text-h2">
                {CATEGORIES[c]} <span className="font-mono text-sm text-muted-foreground">{String(liste.length).padStart(2, "0")}</span>
              </h2>
              <ul className="grid gap-3 lg:grid-cols-2">
                {liste.map((s) => (
                  <li key={s.id} id={`source-${s.id}`} className="panel scroll-mt-28 p-5 text-sm">
                    <p className="font-display text-base font-semibold">
                      <a href={s.url} className="lien text-foreground" rel="noopener noreferrer" target="_blank">
                        {s.titre}
                      </a>
                    </p>
                    <dl className="mt-3 grid gap-x-4 gap-y-1.5 border-t border-hairline pt-3 sm:grid-cols-[6.5rem_1fr]">
                      <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground sm:pt-0.5">Auteur</dt>
                      <dd>{s.auteur}</dd>
                      <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground sm:pt-0.5">Licence</dt>
                      <dd>
                        {s.licenceUrl ? (
                          <a href={s.licenceUrl} className="lien" rel="noopener noreferrer" target="_blank">
                            {s.licence}
                          </a>
                        ) : (
                          s.licence
                        )}
                      </dd>
                      <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground sm:pt-0.5">Usage ici</dt>
                      <dd>{s.usage}</dd>
                      <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground sm:pt-0.5">Obligation</dt>
                      <dd>{s.obligation}</dd>
                    </dl>
                    {s.notice && (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground">Notice de licence complète</summary>
                        <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-hairline bg-background/70 p-3 font-mono text-xs" lang="en" tabIndex={0}>
                          {s.notice}
                        </pre>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </PageShell>
  )
}
