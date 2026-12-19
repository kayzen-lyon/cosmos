import type { Metadata } from "next"
import { z } from "zod"
import { breadcrumbLd, pageMeta } from "@/lib/seo"
import { JsonLd } from "@/components/site/json-ld"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { GlobeLune } from "@/components/lune/globe-lune"
import { readPublicData } from "@/lib/public-data"
import { SITES_ALUNISSAGE } from "@/lib/lune-reperes"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = pageMeta({
  title: "Atlas de la Lune",
  description:
    "Un globe de la Lune à faire tourner : mers, grands cratères et montagnes avec leurs noms officiels, la face cachée et tous les sites d'alunissage réussis, d'Apollo à Chang'e 6.",
  path: "/lune/carte",
})

const ReliefsSchema = z.object({
  source: z.string(),
  reliefs: z.array(
    z.object({ nom: z.string(), nomFr: z.string().optional(), type: z.string(), lat: z.number(), lon: z.number(), diametre: z.number() }),
  ),
})

const coord = (lat: number, lon: number) =>
  `${formatNumber(Math.abs(lat), 2)}° ${lat >= 0 ? "N" : "S"}, ${formatNumber(Math.abs(lon), 2)}° ${lon >= 0 ? "E" : "O"}`

export default function CartePage() {
  const { reliefs } = readPublicData("lune-reliefs.json", ReliefsSchema)
  const faceCachee = SITES_ALUNISSAGE.filter((s) => Math.abs(s.lon) > 90).length

  return (
    <PageShell wide>
      <JsonLd
        data={breadcrumbLd([
          { nom: "La Lune", path: "/lune" },
          { nom: "Atlas", path: "/lune/carte" },
        ])}
      />
      <PageHeader surtitre="La Lune" titre="Atlas de la Lune">
        Les grandes régions de la Lune avec leurs noms officiels, fixés par l&apos;Union astronomique internationale, et les{" "}
        {SITES_ALUNISSAGE.length} atterrissages réussis depuis 1966, toutes agences confondues, placés d&apos;après les images de la sonde
        LRO de la NASA.
      </PageHeader>

      <GlobeLune reliefs={reliefs} sites={SITES_ALUNISSAGE} />

      <section aria-labelledby="face-cachee" className="mt-20 grid gap-10 md:grid-cols-2">
        <div>
          <h2 id="face-cachee" className="text-h2 mb-4">
            La face cachée n&apos;est pas sombre
          </h2>
          <p className="measure leading-relaxed text-muted-foreground">
            La Lune tourne sur elle-même en exactement le temps qu&apos;elle met à faire le tour de la Terre : elle nous montre donc
            toujours la même face. L&apos;autre moitié reçoit autant de Soleil ; on ne la voit simplement jamais depuis la Terre. Elle est
            couverte de cratères et presque sans mers, car sa croûte y est plus épaisse. Seules {faceCachee} missions s&apos;y sont posées,
            toutes chinoises.
          </p>
        </div>
        <div>
          <h2 className="text-h2 mb-4">Les mers ne contiennent pas d&apos;eau</h2>
          <p className="measure leading-relaxed text-muted-foreground">
            Les taches sombres sont d&apos;immenses plaines de lave refroidie, plus jeunes que les hauts plateaux clairs. Les astronomes
            du XVII<sup>e</sup> siècle les ont prises pour des mers, et les noms sont restés : mer de la Tranquillité, océan des Tempêtes…
          </p>
        </div>
      </section>

      <section aria-labelledby="sites" className="mt-20">
        <p className="eyebrow mb-3">De 1966 à aujourd&apos;hui</p>
        <h2 id="sites" className="text-h2 mb-6">
          Les atterrissages réussis
        </h2>
        <div className="cadre-tableau">
          <table className="tableau">
            <caption className="sr-only">Atterrissages réussis sur la Lune, avec leur position</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Mission</th>
                <th scope="col" className="max-sm:hidden">
                  Agence
                </th>
                <th scope="col">Position</th>
              </tr>
            </thead>
            <tbody>
              {SITES_ALUNISSAGE.map((s) => (
                <tr key={s.mission}>
                  <td className="whitespace-nowrap font-mono text-xs">{s.date.split("-").reverse().join("/")}</td>
                  <th scope="row" className="text-left font-medium">
                    {s.mission}
                    <span className="block text-xs font-normal text-muted-foreground sm:hidden">{s.agence}</span>
                    {s.note && <span className="block text-xs font-normal text-muted-foreground">{s.note}</span>}
                  </th>
                  <td className="text-sm max-sm:hidden">
                    {s.agence}
                    <span className="block text-xs text-muted-foreground">{s.pays}</span>
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs">{coord(s.lat, s.lon)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="legende">
          Atterrissages en douceur dont l&apos;engin a fonctionné au sol, même brièvement. Les écrasements (Luna 15, Beresheet, Luna 25,
          Hakuto-R…) ne sont pas listés.
        </p>
      </section>

      <PageSources
        ids={["usgs-gazetteer", "lroc", "nssdc", "solar-system-scope"]}
        note="Noms et positions des reliefs : Gazetteer of Planetary Nomenclature (UAI). Positions des engins : LROC, ou NSSDC pour Luna 9 et Luna 13, jamais retrouvés sur les images."
      />
    </PageShell>
  )
}
