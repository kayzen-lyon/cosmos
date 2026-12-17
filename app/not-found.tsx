import Link from "next/link"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PARCOURS } from "@/lib/nav"

export default function NotFound() {
  return (
    <PageShell>
      <PageHeader surtitre="Erreur 404" titre="Cette page s'est perdue dans l'espace">
        L&apos;adresse demandée n&apos;existe pas. Reprends le voyage depuis l&apos;une de ces étapes.
      </PageHeader>
      <ul className="grid gap-3 sm:grid-cols-2">
        <li>
          <Link href="/" className="block rounded-xl border border-border bg-card/60 p-4 hover:border-primary">
            Accueil
          </Link>
        </li>
        {PARCOURS.map((p) => (
          <li key={p.href}>
            <Link href={p.href} className="block rounded-xl border border-border bg-card/60 p-4 hover:border-primary">
              <span className="font-medium">{p.titre}</span>
              <span className="block text-sm text-muted-foreground">{p.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
