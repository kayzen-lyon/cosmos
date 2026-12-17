"use client"

import Link from "next/link"

export default function Erreur({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="contenu" className="bg-starfield flex min-h-dvh items-center justify-center px-4 pt-[var(--header-h)]">
      <div className="max-w-lg space-y-4 rounded-xl border border-border bg-card/60 p-6">
        <h1 className="text-2xl font-semibold">Ce contenu n&apos;est pas disponible pour le moment</h1>
        <p className="text-muted-foreground">
          Le service qui fournit ces données (par exemple l&apos;API de la NASA) ne répond pas ou a atteint sa limite de requêtes. Réessaie dans
          quelques minutes.
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground">
            Réessayer
          </button>
          <Link href="/" className="rounded-md border border-border px-4 py-2">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </main>
  )
}
