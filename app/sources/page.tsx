import type { Metadata } from "next"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { CATEGORIES, SOURCES, type Source } from "@/lib/sources"

export const metadata: Metadata = {
  title: "Sources et licences",
  description:
    "Toutes les données, images, textes et bibliothèques utilisés par le site, avec leur auteur, leur licence et l'usage qui en est fait.",
}

const ORDRE: Source["categorie"][] = ["donnees", "images", "textes", "bibliotheque"]

export default function SourcesPage() {
  return (
    <PageShell>
      <PageHeader surtitre="Outil" titre="Sources et licences">
        Chaque chiffre, chaque image et chaque texte de ce site vient d&apos;une source ouverte et citée. Voici la liste complète (
        {SOURCES.length} sources), avec la licence et la façon dont nous l&apos;utilisons.
      </PageHeader>

      <div className="mb-8 rounded-xl border border-border bg-card/60 p-5 text-sm text-muted-foreground">
        Cosmos est un site éducatif indépendant. Il n&apos;est ni affilié à la NASA, à l&apos;ESA ou aux autres organismes cités, ni
        approuvé par eux. Les fichiers de données dérivés (public/data) sont diffusés sous la même licence que leur source.
      </div>

      <nav aria-label="Catégories" className="mb-8 flex flex-wrap gap-2 text-sm">
        {ORDRE.map((c) => (
          <a key={c} href={`#${c}`} className="rounded-md border border-border px-3 py-1 hover:border-primary">
            {CATEGORIES[c]}
          </a>
        ))}
      </nav>

      <div className="space-y-12">
        {ORDRE.map((c) => {
          const liste = SOURCES.filter((s) => s.categorie === c).sort((a, b) => a.titre.localeCompare(b.titre, "fr"))
          return (
            <section key={c} id={c} aria-labelledby={`h-${c}`} className="scroll-mt-24">
              <h2 id={`h-${c}`} className="mb-4 text-2xl font-semibold">
                {CATEGORIES[c]} <span className="text-base font-normal text-muted-foreground">({liste.length})</span>
              </h2>
              <ul className="space-y-4">
                {liste.map((s) => (
                  <li key={s.id} id={`source-${s.id}`} className="rounded-xl border border-border bg-card/60 p-4 text-sm">
                    <p className="text-base font-medium">
                      <a href={s.url} className="text-primary underline underline-offset-4" rel="noopener noreferrer" target="_blank">
                        {s.titre}
                      </a>
                    </p>
                    <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[8rem_1fr]">
                      <dt className="text-muted-foreground">Auteur</dt>
                      <dd>{s.auteur}</dd>
                      <dt className="text-muted-foreground">Licence</dt>
                      <dd>
                        {s.licenceUrl ? (
                          <a href={s.licenceUrl} className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
                            {s.licence}
                          </a>
                        ) : (
                          s.licence
                        )}
                      </dd>
                      <dt className="text-muted-foreground">Usage ici</dt>
                      <dd>{s.usage}</dd>
                      <dt className="text-muted-foreground">Obligation</dt>
                      <dd>{s.obligation}</dd>
                    </dl>
                    {s.notice && (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-muted-foreground">Notice de licence complète</summary>
                        <pre className="mt-2 whitespace-pre-wrap rounded-md bg-background/70 p-3 font-mono text-xs" lang="en">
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
