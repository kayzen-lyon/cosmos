"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

/** Lien de navigation qui signale la page en cours (aria-current + repère visuel). */
export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const actif = pathname === href || pathname.startsWith(`${href}/`)
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className="relative rounded-full px-3 py-2 text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
    >
      {children}
      {actif && (
        <span aria-hidden className="absolute inset-x-3 -bottom-[calc((var(--header-h)-2.25rem)/2)] h-px bg-accent shadow-[0_0_8px_hsl(var(--accent))]" />
      )}
    </Link>
  )
}
