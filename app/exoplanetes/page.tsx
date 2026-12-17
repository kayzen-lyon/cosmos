import type { Metadata } from "next"
import ExoplanetExplorer from "@/components/exoplanets/exoplanet-explorer"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { ExoplanetsFileSchema } from "@/lib/data-schemas"
import { readPublicData } from "@/lib/public-data"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = {
  title: "Les exoplanètes",
  description:
    "Toutes les exoplanètes confirmées du NASA Exoplanet Archive : découvertes par année, méthodes de détection, tailles et périodes.",
}

export default function ExoplanetesPage() {
  const file = readPublicData("exoplanets.json", ExoplanetsFileSchema)
  const total = file.planetes.length
  const [d] = file.meta.dateExtraction.split("T")
  const date = new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })

  return (
    <PageShell wide>
      <PageHeader surtitre="Étape 06" titre="Les exoplanètes">
        Une exoplanète tourne autour d&apos;une autre étoile que le Soleil. Le catalogue de la NASA en comptait {formatNumber(total, 0)}{" "}
        confirmées le {date}, date de notre extraction.
      </PageHeader>

      <div className="mb-8 rounded-xl border border-amber-400/40 bg-amber-400/5 p-4 text-sm">
        Ces graphiques montrent des <strong>valeurs de catalogue, pas des images</strong> : presque toutes ces planètes n&apos;ont jamais
        été photographiées. On les détecte de façon indirecte, par leur effet sur la lumière ou le mouvement de leur étoile.
      </div>

      <section className="prose-cosmos mb-10 max-w-3xl space-y-3" aria-labelledby="methodes">
        <h2 id="methodes" className="text-2xl font-semibold">
          Comment les trouve-t-on ?
        </h2>
        <p>
          <strong>Transit</strong> : quand la planète passe devant son étoile, la lumière de l&apos;étoile baisse un tout petit peu, de
          façon régulière. <strong>Vitesses radiales</strong> : la planète fait légèrement « tanguer » son étoile, ce qui décale sa lumière
          vers le bleu puis vers le rouge. <strong>Microlentille gravitationnelle</strong> : une étoile et sa planète, en passant devant une
          étoile plus lointaine, amplifient brièvement sa lumière. <strong>Imagerie directe</strong> : la planète est photographiée, en
          masquant la lumière de l&apos;étoile ; c&apos;est rare.
        </p>
      </section>

      <ExoplanetExplorer />

      <PageSources
        ids={["nasa-exoplanet-archive", "nasa-exoplanetes-definition", "nasa-exoplanetes-detection", "recharts"]}
        note={`Données : ${file.meta.source}, extraction du ${file.meta.dateExtraction}. ${file.meta.remerciement ?? ""}`}
      />
    </PageShell>
  )
}
