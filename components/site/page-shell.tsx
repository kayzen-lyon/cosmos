import type { ReactNode } from "react"
import { SiteFooter } from "./site-footer"

/** Gabarit des pages de contenu : décalage sous l'en-tête fixe, largeur maximale, pied de page. */
export function PageShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <>
      <main id="contenu" tabIndex={-1} className="bg-starfield grain min-h-dvh pt-[var(--header-h)] outline-none">
        <div className={`mx-auto px-4 pb-20 pt-12 sm:px-6 sm:pt-16 ${wide ? "max-w-7xl" : "max-w-5xl"}`}>{children}</div>
      </main>
      <SiteFooter />
    </>
  )
}

export function PageHeader({ surtitre, titre, children }: { surtitre?: string; titre: string; children?: ReactNode }) {
  return (
    <header className="mb-12 max-w-4xl space-y-5 border-b border-hairline pb-10">
      {surtitre && <p className="eyebrow">{surtitre}</p>}
      <h1 className="text-h1">{titre}</h1>
      {children && <div className="measure text-lg leading-relaxed text-muted-foreground text-pretty">{children}</div>}
    </header>
  )
}
