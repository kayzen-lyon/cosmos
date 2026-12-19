"use client"

import { useEffect, useRef, useState } from "react"

const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })

/**
 * Nombre qui défile de 0 jusqu'à sa valeur quand il entre à l'écran, une seule fois.
 * Le rendu serveur affiche directement la valeur finale (moteurs de recherche, JavaScript désactivé),
 * et rien ne bouge si le mouvement est réduit. Les lecteurs d'écran lisent toujours la valeur finale.
 */
export function Compteur({ valeur, duree = 1400 }: { valeur: number; duree?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [affiche, setAffiche] = useState(valeur)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight) return // déjà visible au chargement : pas d'animation
    setAffiche(0)
    let frame = 0
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        obs.disconnect()
        const t0 = performance.now()
        const pas = (t: number) => {
          const k = Math.min(1, (t - t0) / duree)
          setAffiche(Math.round(valeur * (1 - Math.pow(1 - k, 3))))
          if (k < 1) frame = requestAnimationFrame(pas)
        }
        frame = requestAnimationFrame(pas)
      },
      { threshold: 0.4 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [valeur, duree])

  return (
    <span ref={ref}>
      <span aria-hidden>{nf.format(affiche)}</span>
      <span className="sr-only">{nf.format(valeur)}</span>
    </span>
  )
}
