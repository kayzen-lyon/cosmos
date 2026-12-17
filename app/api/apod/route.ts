import { NextResponse } from "next/server"
import { apodPageUrl, fetchApod } from "@/lib/apod"

export const revalidate = 86400

/** Image du jour (APOD) relayée côté serveur, sans exposer la clé d'API. Mise en cache 24 h. */
export async function GET() {
  const apod = await fetchApod()
  if (!apod) return NextResponse.json({ erreur: "Image du jour indisponible pour le moment." }, { status: 503 })
  return NextResponse.json(
    { ...apod, page: apodPageUrl(apod.date) },
    { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" } },
  )
}
