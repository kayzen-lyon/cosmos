import Link from "next/link"
import { getSources } from "@/lib/sources"

/** Encadré « Sources de cette page », placé en bas de chaque page. */
export function PageSources({ ids, note }: { ids: string[]; note?: string }) {
  const sources = getSources(ids)
  return (
    <aside aria-labelledby="sources-page" className="mt-20 border-t border-hairline pt-8 text-sm">
      <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow mb-2">Références</p>
          <h2 id="sources-page" className="text-2xl">
            Sources de cette page
          </h2>
        </div>
        <div>
          <ul className="divide-y divide-[hsl(var(--hairline))]">
            {sources.map((s) => (
              <li key={s.id} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <a href={s.url} className="text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-accent" rel="noopener noreferrer" target="_blank">
                  {s.titre}
                </a>
                <span className="min-w-0 break-words font-mono text-xs text-muted-foreground sm:max-w-[50%] sm:text-right">
                  {s.auteur} · {s.licence}
                </span>
              </li>
            ))}
          </ul>
          {note && <p className="mt-3 text-muted-foreground">{note}</p>}
          <p className="mt-4 text-muted-foreground">
            Liste complète et licences sur la{" "}
            <Link href="/sources" className="text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-accent">
              page Sources
            </Link>
            .
          </p>
        </div>
      </div>
    </aside>
  )
}
