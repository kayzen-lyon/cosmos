import type { ReactNode } from "react"
import { SiteFooter } from "./site-footer"

/** Gabarit des pages de contenu : décalage sous l'en-tête fixe, largeur maximale, pied de page. */
export function PageShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <>
      <main id="contenu" className="bg-starfield min-h-dvh pt-[var(--header-h)]">
        <div className={`mx-auto px-4 pb-16 pt-8 sm:px-6 ${wide ? "max-w-7xl" : "max-w-5xl"}`}>{children}</div>
      </main>
      <SiteFooter />
    </>
  )
}

export function PageHeader({ surtitre, titre, children }: { surtitre?: string; titre: string; children?: ReactNode }) {
  return (
    <header className="mb-8 max-w-3xl space-y-3">
      {surtitre && <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{surtitre}</p>}
      <h1 className="text-4xl font-semibold sm:text-5xl">{titre}</h1>
      {children && <div className="text-lg text-muted-foreground text-pretty">{children}</div>}
    </header>
  )
}
