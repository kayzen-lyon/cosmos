import Link from "next/link"
import { OUTILS, PARCOURS, SITE } from "@/lib/nav"
import { MenuDetails } from "./menu-details"
import { NavLink } from "./nav-link"

function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-7 w-7">
      <circle cx="16" cy="16" r="4.5" fill="hsl(var(--primary))" />
      <ellipse cx="16" cy="16" rx="13" ry="4.6" fill="none" stroke="hsl(var(--foreground) / 0.85)" strokeWidth="1.1" transform="rotate(-25 16 16)" />
      <circle cx="27.2" cy="10.6" r="1.6" fill="hsl(var(--accent))" />
    </svg>
  )
}

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[var(--header-h)] border-b border-hairline bg-background/60 backdrop-blur-xl backdrop-saturate-150">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Aller au contenu
      </a>
      <div className="mx-auto flex h-full max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-serif text-2xl tracking-tight">
          <Logo />
          {SITE.nom}
        </Link>

        <nav aria-label="Parcours" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center text-sm">
            {PARCOURS.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.titre}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 text-sm lg:ml-0">
          <span className="hidden sm:contents">
            <NavLink href="/quiz">Quiz</NavLink>
            <NavLink href="/glossaire">Glossaire</NavLink>
          </span>

          {/* Menu complet : <details> natif, fonctionne sans JavaScript et au clavier ; se referme après navigation ou avec Échap. */}
          <MenuDetails className="group relative ml-1">
            <summary aria-label="Menu complet du site" className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-foreground/15 px-4 py-2 transition-colors hover:bg-foreground/5 [&::-webkit-details-marker]:hidden">
              <span>Menu</span>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3 w-3 transition-transform duration-300 group-open:rotate-180">
                <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </summary>
            <div className="absolute right-0 mt-3 max-h-[calc(100dvh-var(--header-h)-1.5rem)] w-[min(92vw,38rem)] overflow-y-auto overscroll-contain rounded-carte border border-hairline bg-popover p-2 shadow-e4 group-open:animate-in group-open:fade-in-0 group-open:slide-in-from-top-1">
              <div className="grid gap-1 sm:grid-cols-2">
                <div className="p-3">
                  <p className="eyebrow mb-3">Parcours</p>
                  <ul className="space-y-0.5">
                    {PARCOURS.map((item, i) => (
                      <li key={item.href}>
                        <Link href={item.href} className="flex items-baseline gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-foreground/5">
                          <span className="font-mono text-[0.6875rem] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                          {item.titre}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-foreground/[0.03] p-3">
                  <p className="eyebrow mb-3">Outils</p>
                  <ul className="space-y-0.5">
                    {OUTILS.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className="block rounded-lg px-2 py-1.5 transition-colors hover:bg-foreground/5">
                          {item.titre}
                          <span className="block text-xs text-muted-foreground">{item.description}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </MenuDetails>
        </div>
      </div>
    </header>
  )
}
