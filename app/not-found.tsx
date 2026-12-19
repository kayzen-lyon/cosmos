import Link from "next/link"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PARCOURS } from "@/lib/nav"

export default function NotFound() {
  return (
    <PageShell>
      <p aria-hidden className="pointer-events-none -mb-6 select-none font-display font-bold tracking-tight text-[clamp(7rem,24vw,14rem)] leading-none text-foreground/[0.07]">
        404
      </p>
      <PageHeader surtitre="Erreur 404" titre="Cette page s'est perdue dans l'espace">
        L&apos;adresse demandée n&apos;existe pas. Reprends le voyage depuis l&apos;une de ces étapes.
      </PageHeader>
      <div className="mb-6">
        <Link href="/" className="btn-action group">
          Revenir à l&apos;accueil
          <span aria-hidden className="fleche inline-block">
            →
          </span>
        </Link>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {PARCOURS.map((p, i) => (
          <li key={p.href}>
            <Link href={p.href} className="panel-lien h-full p-5">
              <span className="font-mono text-[0.6875rem] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-1 block font-display font-bold tracking-tight text-2xl">{p.titre}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{p.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
