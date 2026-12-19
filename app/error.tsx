"use client"

import Link from "next/link"

export default function Erreur({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenu" className="bg-starfield grain flex min-h-dvh items-center px-4 pt-[var(--header-h)] sm:px-6">
      <div className="mx-auto w-full max-w-3xl space-y-6 py-16">
        <p className="eyebrow">Service momentanément indisponible</p>
        <h1 className="text-h2">Ce contenu n&apos;est pas disponible pour le moment</h1>
        <p className="measure text-lg leading-relaxed text-muted-foreground">
          Le service qui fournit ces données (par exemple l&apos;API de la NASA) ne répond pas ou a atteint sa limite de requêtes. Réessaie dans
          quelques minutes.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={reset} className="btn-action">
            Réessayer
          </button>
          <Link href="/" className="btn-quiet">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </main>
  )
}
