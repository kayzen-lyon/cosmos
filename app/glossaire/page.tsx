import type { Metadata } from "next"
import { absolu, breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { FiltreGlossaire } from "@/components/site/filtre-glossaire"
import { GLOSSARY } from "@/lib/glossary"
import { getSource } from "@/lib/sources"

export const metadata: Metadata = pageMeta({
  title: "Glossaire",
  description: "Les mots de l'astronomie expliqués simplement, chacun avec sa source.",
  path: "/glossaire",
})

const initiale = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "")[0].toUpperCase()

export default function GlossairePage() {
  const lettres = [...new Set(GLOSSARY.map((g) => initiale(g.terme)))]
  const ids = [...new Set(GLOSSARY.flatMap((g) => g.sources))]

  return (
    <PageShell>
      <JsonLd data={breadcrumbLd([{ nom: "Glossaire", path: "/glossaire" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: "Glossaire de l'astronomie",
          inLanguage: "fr-FR",
          url: absolu("/glossaire"),
          hasDefinedTerm: GLOSSARY.map((g) => ({
            "@type": "DefinedTerm",
            name: g.terme,
            description: g.definition,
            url: absolu(`/glossaire#${g.id}`),
          })),
        }}
      />
      <PageHeader surtitre="Outil" titre="Glossaire">
        {GLOSSARY.length} mots de l&apos;astronomie expliqués simplement. Dans les fiches, un mot souligné en pointillés renvoie ici.
      </PageHeader>

      <nav
        aria-label="Lettres"
        className="sticky top-[var(--header-h)] z-10 -mx-4 mb-10 space-y-3 border-b border-hairline bg-background/80 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6"
      >
        <FiltreGlossaire total={GLOSSARY.length} />
        <div className="flex flex-wrap gap-1.5">
          {lettres.map((l) => (
            <a key={l} href={`#lettre-${l}`} className="pastille font-mono">
              {l}
            </a>
          ))}
        </div>
      </nav>

      <div className="space-y-14">
        {lettres.map((l) => (
          <section key={l} data-lettre={l} aria-labelledby={`lettre-${l}`} className="grid gap-4 md:grid-cols-[6rem_1fr]">
            <h2
              id={`lettre-${l}`}
              className="text-6xl leading-none text-foreground/80 md:sticky md:top-[calc(var(--header-h)+5rem)] md:self-start"
            >
              {l}
            </h2>
            <dl className="grid gap-3 lg:grid-cols-2">
              {GLOSSARY.filter((g) => initiale(g.terme) === l).map((g) => (
                <div
                  key={g.id}
                  id={g.id}
                  data-terme={`${g.terme} ${g.variantes.join(" ")} ${g.definition}`}
                  className="panel scroll-mt-40 p-5 transition-colors target:border-accent/60 target:bg-accent/[0.06]"
                >
                  <dt className="font-display text-lg font-semibold">{g.terme}</dt>
                  <dd className="mt-1.5 leading-relaxed text-muted-foreground">{g.definition}</dd>
                  {g.sources.length > 0 && (
                    <dd className="mt-3 border-t border-hairline pt-2.5 text-xs text-muted-foreground">
                      Source :{" "}
                      {g.sources.map((id, i) => {
                        const s = getSource(id)
                        return (
                          <span key={id}>
                            {i > 0 && ", "}
                            <a href={s.url} className="lien" rel="noopener noreferrer" target="_blank">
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
