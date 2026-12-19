"use client"

import { useEffect, useState } from "react"

const normaliser = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

/**
 * Recherche instantanée dans le glossaire : masque les définitions qui ne contiennent pas le texte tapé
 * (sans tenir compte des accents) et les lettres devenues vides. Le glossaire complet reste dans le HTML,
 * lisible sans JavaScript ; le nombre de résultats est annoncé aux lecteurs d'écran.
 */
export function FiltreGlossaire({ total }: { total: number }) {
  const [texte, setTexte] = useState("")
  const [trouves, setTrouves] = useState(total)

  useEffect(() => {
    const q = normaliser(texte.trim())
    let n = 0
    document.querySelectorAll<HTMLElement>("[data-terme]").forEach((el) => {
      const ok = !q || normaliser(el.dataset.terme ?? "").includes(q)
      el.hidden = !ok
      if (ok) n++
    })
    document.querySelectorAll<HTMLElement>("[data-lettre]").forEach((sec) => {
      sec.hidden = !sec.querySelector("[data-terme]:not([hidden])")
    })
    setTrouves(n)
  }, [texte])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor="filtre-glossaire" className="sr-only">
        Chercher un mot
      </label>
      <input
        id="filtre-glossaire"
        type="search"
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        placeholder="Chercher un mot (ex. nébuleuse)"
        autoComplete="off"
        className="champ w-full rounded-full px-4 py-2.5 sm:w-80"
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {texte.trim() ? (trouves === 0 ? "Aucun mot trouvé" : `${trouves} mot${trouves > 1 ? "s" : ""} sur ${total}`) : ""}
      </p>
    </div>
  )
}
