import Link from "next/link"
import { getSources } from "@/lib/sources"

/** Encadré « Sources de cette page », placé en bas de chaque page. */
export function PageSources({ ids, note }: { ids: string[]; note?: string }) {
  const sources = getSources(ids)
  return (
    <aside aria-labelledby="sources-page" className="mt-12 rounded-xl border border-border bg-card/60 p-5 text-sm">
      <h2 id="sources-page" className="mb-3 text-base font-semibold">
        Sources de cette page
      </h2>
      <ul className="space-y-2">
        {sources.map((s) => (
          <li key={s.id}>
            <a href={s.url} className="text-primary underline underline-offset-4" rel="noopener noreferrer" target="_blank">
              {s.titre}
            </a>{" "}
            <span className="text-muted-foreground">
              — {s.auteur} · {s.licence}
            </span>
          </li>
        ))}
      </ul>
      {note && <p className="mt-3 text-muted-foreground">{note}</p>}
      <p className="mt-3 text-muted-foreground">
        Liste complète et licences sur la{" "}
        <Link href="/sources" className="underline underline-offset-4">
          page Sources
        </Link>
        .
      </p>
    </aside>
  )
}
