import type { Metadata } from "next"
import Link from "next/link"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { GrilleMois } from "@/components/lune/grille-mois"
import { decalageParis, fetchEtatsLune, fetchPhases, NOM_PHASE } from "@/lib/lune"
import { ECLIPSES, NOM_ECLIPSE } from "@/lib/lune-reperes"
import { jourParis } from "@/lib/lune-donnees"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Calendrier lunaire",
  description:
    "Les phases de la Lune jour par jour, à l'heure de Paris, les prochaines pleines lunes avec leur distance (super-lunes et mini-lunes) et les éclipses visibles depuis Lyon.",
  path: "/lune/calendrier",
})

export const revalidate = 86400

const PARIS = "Europe/Paris"
const NOMS_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
const dateHeure = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { timeZone: PARIS, weekday: "short", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })

/** Seuils usuels (et arbitraires) : la distance moyenne de la Lune est de 384 400 km. */
const SUPER = 360_000
const MINI = 405_000

const lienMois = (a: number, m: number) => {
  const d = new Date(Date.UTC(a, m - 1, 1))
  return `/lune/calendrier?mois=${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

export default async function CalendrierPage({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  const { mois: demande } = await searchParams
  const [aujA, aujM] = jourParis(new Date()).split("-").map(Number)
  const m = /^(19\d\d|20\d\d|2100)-(0[1-9]|1[0-2])$/.exec(demande ?? "")
  const annee = m ? Number(m[1]) : aujA
  const mois = m ? Number(m[2]) : aujM
  const nbJours = new Date(Date.UTC(annee, mois, 0)).getUTCDate()

  // La Lune de chaque soir à 21 h, heure de Paris (le décalage change avec l'heure d'été).
  const debut = new Date(Date.UTC(annee, mois - 1, 1, 21 - decalageParis(new Date(Date.UTC(annee, mois - 1, 1, 12)))))
  const maintenant = new Date()
  const [etats, phasesMois, prochaines] = await Promise.all([
    fetchEtatsLune(debut, nbJours, "1d", 86400 * 30),
    fetchPhases(new Date(Date.UTC(annee, mois - 1, 1) - 2 * 86400000), 8, 86400 * 30),
    fetchPhases(maintenant, 52),
  ])
  const pleines = (prochaines ?? []).filter((p) => p.type === "pleine").slice(0, 13)
  const distances = await Promise.all(pleines.map((p) => fetchEtatsLune(new Date(p.date), 1, "1d", 86400 * 30, true)))
  const eclipses = ECLIPSES.filter((e) => new Date(e.maximum) > maintenant)

  return (
    <PageShell wide>
      <JsonLd
        data={breadcrumbLd([
          { nom: "La Lune", path: "/lune" },
          { nom: "Calendrier", path: "/lune/calendrier" },
        ])}
      />
      <PageHeader surtitre="La Lune" titre="Calendrier lunaire">
        La Lune de chaque soir à 21 h vue de Lyon, éclairée et orientée comme dans le ciel. Les heures des phases sont celles de
        l&apos;Observatoire naval des États-Unis, converties à l&apos;heure de Paris.
      </PageHeader>

      <section aria-labelledby="mois">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 id="mois" className="text-h2 first-letter:uppercase">
            {NOMS_MOIS[mois - 1]} {annee}
          </h2>
          <nav aria-label="Changer de mois" className="flex gap-2">
            <Link className="btn-outil" href={lienMois(annee, mois - 1)} rel="nofollow">
              ← Mois précédent
            </Link>
            <Link className="btn-outil" href="/lune/calendrier">
              Ce mois-ci
            </Link>
            <Link className="btn-outil" href={lienMois(annee, mois + 1)} rel="nofollow">
              Mois suivant →
            </Link>
          </nav>
        </div>
        {etats && etats.length === nbJours ? (
          <GrilleMois annee={annee} mois={mois} etats={etats} phases={phasesMois ?? []} />
        ) : (
          <p role="status" className="encadre">
            Ces données ne sont pas disponibles pour le moment (le service de l&apos;IMCCE ne répond pas). Réessaie un peu plus tard.
          </p>
        )}
        {phasesMois && (
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            {phasesMois
              .filter((p) => jourParis(new Date(p.date)).startsWith(`${annee}-${String(mois).padStart(2, "0")}`))
              .map((p) => (
                <li key={p.date}>
                  <strong>{NOM_PHASE[p.type]}</strong> <span className="font-mono text-xs text-muted-foreground">{dateHeure(p.date)}</span>
                </li>
              ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="pleines" className="mt-20">
        <p className="eyebrow mb-3">Les 13 prochaines</p>
        <h2 id="pleines" className="text-h2 mb-4">
          Pleines lunes, super-lunes et mini-lunes
        </h2>
        <p className="measure mb-6 text-muted-foreground">
          L&apos;orbite de la Lune est elliptique : sa distance varie d&apos;environ 356 000 à 407 000 km. Une pleine lune proche paraît
          jusqu&apos;à 14 % plus grande qu&apos;une pleine lune lointaine. Il n&apos;existe pas de définition officielle : on parle ici de
          super-lune quand la distance entre les centres de la Terre et de la Lune est inférieure à {formatNumber(SUPER, 0)} km, et de mini-lune au-delà de {formatNumber(MINI, 0)} km.
        </p>
        {pleines.length > 0 ? (
          <div className="cadre-tableau">
            <table className="tableau">
              <caption className="sr-only">Prochaines pleines lunes et distance entre les centres de la Terre et de la Lune</caption>
              <thead>
                <tr>
                  <th scope="col">Date (heure de Paris)</th>
                  <th scope="col" className="text-right">
                    Distance
                  </th>
                  <th scope="col">Type</th>
                </tr>
              </thead>
              <tbody>
                {pleines.map((p, i) => {
                  const d = distances[i]?.[0]?.distanceKm ?? null
                  const type = d === null ? "—" : d < SUPER ? "Super-lune" : d > MINI ? "Mini-lune" : "Ordinaire"
                  return (
                    <tr key={p.date}>
                      <td className="font-mono text-xs">{dateHeure(p.date)}</td>
                      <td className="text-right font-mono tabular-nums">{d === null ? "—" : `${formatNumber(d, 0)} km`}</td>
                      <td className={type === "Ordinaire" ? "text-muted-foreground" : "font-medium"}>{type}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p role="status" className="encadre">
            Ces données ne sont pas disponibles pour le moment (le service de l&apos;USNO ne répond pas). Réessaie un peu plus tard.
          </p>
        )}
      </section>

      <section aria-labelledby="eclipses" className="mt-20">
        <p className="eyebrow mb-3">Jusqu&apos;à fin 2028</p>
        <h2 id="eclipses" className="text-h2 mb-6">
          Les prochaines éclipses
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {eclipses.map((e) => (
            <li key={e.maximum} className={`panel p-5 ${e.visibleLyon ? "" : "opacity-75"}`}>
              <p className="font-display text-lg font-semibold">
                Éclipse {e.astre === "lune" ? "de Lune" : "de Soleil"} {NOM_ECLIPSE[e.type]}
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">Maximum : {dateHeure(e.maximum)}</p>
              <p className="mt-3 text-sm leading-relaxed">
                <span className={`mr-2 inline-block rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${e.visibleLyon ? "bg-accent/15 text-foreground" : "bg-foreground/5 text-muted-foreground"}`}>
                  {e.visibleLyon ? "Visible de Lyon" : "Peu ou pas visible de Lyon"}
                  <span className="sr-only"> : </span>
                </span>
                {e.lyon}
              </p>
            </li>
          ))}
        </ul>
        <p className="legende mt-4">
          Ne regarde jamais le Soleil sans lunettes d&apos;éclipse homologuées (norme ISO 12312-2), même pendant une éclipse partielle.
        </p>
      </section>

      <PageSources
        ids={["usno", "imcce-miriade", "nasa-eclipses", "solar-system-scope"]}
        note="Phases : USNO. Éclairage, orientation et distances : IMCCE. Éclipses : catalogue de la NASA (F. Espenak), visibilité depuis Lyon vérifiée avec les hauteurs calculées par l'IMCCE."
      />
    </PageShell>
  )
}
