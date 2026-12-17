import type { Metadata } from "next"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { SCALES } from "@/lib/scales"
import { getSource } from "@/lib/sources"
import { formatNumber, toSuperscript } from "@/lib/units"

export const metadata: Metadata = {
  title: "Les échelles de l'Univers",
  description: "De la Terre à l'Univers observable, par puissances de dix : chaque étape avec sa taille et sa source.",
}

export default function EchellesPage() {
  const exps = SCALES.map((s) => Math.log10(s.tailleMetres))
  const min = Math.floor(Math.min(...exps))
  const max = Math.ceil(Math.max(...exps))
  const ids = [...new Set(SCALES.map((s) => s.source))]

  return (
    <PageShell>
      <PageHeader surtitre="Étape 07" titre="Les échelles de l'Univers">
        Chaque marche multiplie la taille. Pour garder tout sur une seule page, on compte en <strong>puissances de dix</strong> : 10
        {toSuperscript(3)} = 1 000, 10{toSuperscript(6)} = 1 million. Gagner un exposant, c&apos;est être dix fois plus grand.
      </PageHeader>

      <ol className="relative space-y-6 border-l border-border pl-6">
        {SCALES.map((s, i) => {
          const e = exps[i]
          const ratio = i > 0 ? s.tailleMetres / SCALES[i - 1].tailleMetres : null
          const src = getSource(s.source)
          return (
            <li key={s.id} id={s.id} className="relative">
              <span className="absolute -left-[1.85rem] top-2 h-3 w-3 rounded-full border-2 border-primary bg-background" aria-hidden />
              <article className="rounded-xl border border-border bg-card/60 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-semibold">{s.titre}</h2>
                  <p className="font-mono text-sm text-primary">≈ 10{toSuperscript(Math.round(e))} m</p>
                </div>
                <p className="mt-1 text-sm font-medium">{s.tailleTexte}</p>
                <div className="mt-3 h-2 w-full rounded-full bg-muted" aria-hidden>
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-accent to-primary"
                    style={{ width: `${Math.max(2, ((e - min) / (max - min)) * 100)}%` }}
                  />
                </div>
                <p className="mt-3 text-muted-foreground">{s.description}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {ratio !== null && ratio >= 1 && <>Environ {formatNumber(ratio, ratio < 10 ? 1 : 0)} fois l&apos;étape précédente. </>}
                  Source :{" "}
                  <a href={src.url} className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
                    {src.titre}
                  </a>
                </p>
              </article>
            </li>
          )
        })}
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">
        La barre colorée est logarithmique : elle avance d&apos;un même pas chaque fois que la taille est multipliée par dix.
      </p>

      <PageSources ids={ids} />
    </PageShell>
  )
}
