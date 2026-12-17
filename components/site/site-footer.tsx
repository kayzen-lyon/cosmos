import Link from "next/link"
import { OUTILS, PARCOURS, SITE } from "@/lib/nav"

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="font-display text-lg font-semibold">{SITE.nom}</p>
          <p className="max-w-md text-muted-foreground">{SITE.description}</p>
          <p className="max-w-md text-muted-foreground">
            Site indépendant, non affilié à la NASA, à l&apos;ESA ni à aucune agence spatiale. Les données et images
            proviennent de sources ouvertes, toutes citées sur la{" "}
            <Link href="/sources" className="text-primary underline underline-offset-4">
              page Sources
            </Link>
            .
          </p>
        </div>
        <nav aria-label="Parcours (pied de page)">
          <p className="mb-2 font-semibold">Parcours</p>
          <ul className="space-y-1 text-muted-foreground">
            {PARCOURS.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="hover:text-foreground">
                  {i.titre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Outils (pied de page)">
          <p className="mb-2 font-semibold">Outils</p>
          <ul className="space-y-1 text-muted-foreground">
            {OUTILS.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="hover:text-foreground">
                  {i.titre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
