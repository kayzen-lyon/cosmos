"use client"

import { useEffect, useState } from "react"

const deux = (n: number) => String(n).padStart(2, "0")

/** Compte à rebours jusqu'à une date ; le rendu serveur n'affiche rien pour éviter un écart d'horloge. */
export function CompteARebours({ date }: { date: string }) {
  const cible = new Date(date).getTime()
  const [maintenant, setMaintenant] = useState<number | null>(null)

  useEffect(() => {
    setMaintenant(Date.now())
    const id = window.setInterval(() => setMaintenant(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  if (maintenant === null) return null
  const reste = Math.max(0, Math.floor((cible - maintenant) / 1000))
  if (reste === 0) return <span className="font-mono">Décollage imminent ou en cours</span>
  const j = Math.floor(reste / 86400)
  const h = Math.floor((reste % 86400) / 3600)
  const m = Math.floor((reste % 3600) / 60)
  const s = reste % 60
  return (
    <span className="font-mono tabular-nums" aria-label={`Dans ${j} jours, ${h} heures et ${m} minutes`}>
      T − {j > 0 && `${j} j `}
      {deux(h)} h {deux(m)} min <span aria-hidden>{deux(s)} s</span>
    </span>
  )
}
