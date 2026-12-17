import Link from "next/link"
import { OUTILS, PARCOURS, SITE } from "@/lib/nav"

function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-7 w-7">
      <circle cx="16" cy="16" r="5" fill="hsl(var(--primary))" />
      <ellipse cx="16" cy="16" rx="13" ry="5" fill="none" stroke="hsl(var(--accent))" strokeWidth="1.5" transform="rotate(-25 16 16)" />
      <circle cx="27" cy="11" r="1.8" fill="hsl(var(--foreground))" />
    </svg>
  )
}

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[var(--header-h)] border-b border-border/60 bg-background/75 backdrop-blur-md">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Aller au contenu
      </a>
      <div className="mx-auto flex h-full max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
          <Logo />
          {SITE.nom}
        </Link>

        <nav aria-label="Parcours" className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-1 text-sm">
            {PARCOURS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-md px-2.5 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {item.titre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 text-sm">
          <Link href="/quiz" className="hidden rounded-md px-2.5 py-2 text-muted-foreground hover:text-foreground sm:block">
            Quiz
          </Link>
          <Link href="/glossaire" className="hidden rounded-md px-2.5 py-2 text-muted-foreground hover:text-foreground sm:block">
            Glossaire
          </Link>

          {/* Menu complet : <details> natif, fonctionne sans JavaScript et au clavier. */}
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border border-border px-3 py-2 hover:bg-secondary [&::-webkit-details-marker]:hidden">
              <span>Menu</span>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3 w-3 transition-transform group-open:rotate-180">
                <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </summary>
            <div className="absolute right-0 mt-2 w-[min(92vw,36rem)] rounded-xl border border-border bg-popover p-4 shadow-2xl">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Parcours</p>
                  <ul className="space-y-1">
                    {PARCOURS.map((item, i) => (
                      <li key={item.href}>
                        <Link href={item.href} className="block rounded-md px-2 py-1.5 hover:bg-secondary">
                          <span className="mr-2 font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>
                          {item.titre}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Outils</p>
                  <ul className="space-y-1">
                    {OUTILS.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className="block rounded-md px-2 py-1.5 hover:bg-secondary">
                          {item.titre}
                          <span className="block text-xs text-muted-foreground">{item.description}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  )
}
