"use client"

import { useEffect, useState } from "react"

/**
 * Suit le défilement de la page : marque l'en-tête comme « défilé » (fond plus dense, ombre),
 * alimente la barre de progression de lecture (--progression) et affiche le bouton « Haut de page ».
 * Une seule écoute passive, regroupée par image (requestAnimationFrame).
 */
export function ScrollState() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    const maj = () => {
      frame = 0
      const y = window.scrollY
      const max = root.scrollHeight - window.innerHeight
      root.toggleAttribute("data-defile", y > 8)
      root.style.setProperty("--progression", max > 0 ? String(Math.min(1, y / max)) : "0")
      setVisible(y > window.innerHeight * 1.2)
    }
    const surDefilement = () => {
      if (!frame) frame = requestAnimationFrame(maj)
    }
    maj()
    window.addEventListener("scroll", surDefilement, { passive: true })
    window.addEventListener("resize", surDefilement, { passive: true })
    return () => {
      window.removeEventListener("scroll", surDefilement)
      window.removeEventListener("resize", surDefilement)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  const remonter = () => {
    const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: doux ? "smooth" : "auto" })
    document.getElementById("contenu")?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
      onClick={remonter}
      aria-label="Revenir en haut de la page"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`btn-outil fixed bottom-5 right-5 z-30 h-11 w-11 justify-center p-0 shadow-e3 transition-[opacity,transform] duration-300 ease-sortie ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4">
        <path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  )
}
