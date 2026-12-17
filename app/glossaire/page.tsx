import type { Metadata } from "next"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { GLOSSARY } from "@/lib/glossary"
import { getSource } from "@/lib/sources"

export const metadata: Metadata = {
  title: "Glossaire",
  description: "Les mots de l'astronomie expliqués simplement, chacun avec sa source.",
}

const initiale = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "")[0].toUpperCase()

export default function GlossairePage() {
  const lettres = [...new Set(GLOSSARY.map((g) => initiale(g.terme)))]
  const ids = [...new Set(GLOSSARY.flatMap((g) => g.sources))]

  return (
    <PageShell>
      <PageHeader surtitre="Outil" titre="Glossaire">
        {GLOSSARY.length} mots de l&apos;astronomie expliqués simplement. Dans les fiches, un mot souligné en pointillés renvoie ici.
      </PageHeader>

      <nav aria-label="Lettres" className="mb-8 flex flex-wrap gap-2">
        {lettres.map((l) => (
          <a key={l} href={`#lettre-${l}`} className="rounded-md border border-border px-2.5 py-1 font-mono text-sm hover:border-primary">
            {l}
          </a>
        ))}
      </nav>

      <div className="space-y-10">
        {lettres.map((l) => (
          <section key={l} aria-labelledby={`lettre-${l}`}>
            <h2 id={`lettre-${l}`} className="mb-4 font-mono text-2xl text-primary">
              {l}
            </h2>
            <dl className="space-y-5">
              {GLOSSARY.filter((g) => initiale(g.terme) === l).map((g) => (
                <div key={g.id} id={g.id} className="scroll-mt-24 rounded-xl border border-border bg-card/60 p-4 target:border-primary">
                  <dt className="text-lg font-semibold">{g.terme}</dt>
                  <dd className="mt-1 text-muted-foreground">{g.definition}</dd>
                  {g.sources.length > 0 && (
                    <dd className="mt-2 text-xs text-muted-foreground">
                      Source :{" "}
                      {g.sources.map((id, i) => {
                        const s = getSource(id)
                        return (
                          <span key={id}>
                            {i > 0 && ", "}
                            <a href={s.url} className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
                              {s.titre}
                            </a>
                          </span>
                        )
                      })}
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <PageSources ids={ids} />
    </PageShell>
  )
}
