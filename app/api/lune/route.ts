import { NextResponse } from "next/server"
import { z } from "zod"
import { donneesLune } from "@/lib/lune-donnees"

const Requete = z.object({ date: z.string().datetime({ offset: true }) })

/** Données de la Lune pour une date choisie sur la page /lune (IMCCE et USNO interrogés côté serveur). */
export async function GET(req: Request) {
  const parsed = Requete.safeParse({ date: new URL(req.url).searchParams.get("date") })
  if (!parsed.success) return NextResponse.json({ erreur: "Date invalide." }, { status: 400 })
  const date = new Date(parsed.data.date)
  // Les deux services couvrent au moins 1900-2100.
  if (date.getUTCFullYear() < 1900 || date.getUTCFullYear() > 2100)
    return NextResponse.json({ erreur: "Choisis une date entre 1900 et 2100." }, { status: 400 })
  // Arrondi à la minute : deux visiteurs qui demandent la même minute partagent le même cache.
  date.setUTCSeconds(0, 0)
  const donnees = await donneesLune(date)
  if (!donnees) return NextResponse.json({ erreur: "Le service de l'IMCCE ne répond pas." }, { status: 503 })
  return NextResponse.json(donnees, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } })
}
