"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef, type ReactNode } from "react"

/**
 * Menu en <details> natif (utilisable sans JavaScript), complété côté client :
 * il se referme après une navigation, avec la touche Échap (le focus revient au bouton) et au clic en dehors.
 */
export function MenuDetails({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    if (ref.current) ref.current.open = false
  }, [pathname])

  useEffect(() => {
    const fermer = (e: KeyboardEvent | MouseEvent) => {
      const el = ref.current
      if (!el?.open) return
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return
        el.open = false
        el.querySelector("summary")?.focus()
      } else if (!el.contains(e.target as Node)) {
        el.open = false
      }
    }
    document.addEventListener("keydown", fermer)
    document.addEventListener("click", fermer)
    return () => {
      document.removeEventListener("keydown", fermer)
      document.removeEventListener("click", fermer)
    }
  }, [])

  return (
    <details ref={ref} className={className}>
      {children}
    </details>
  )
}
