import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { PLANETS, TYPE_LABEL } from "@/lib/planets"
import { formatNumber } from "@/lib/units"

export const metadata: Metadata = {
  title: "Les planètes",
  description: "Les fiches des huit planètes du Système solaire et des planètes naines Pluton et Cérès.",
}

const thumb = (slug: string) => (["pluton", "ceres"].includes(slug) ? null : `/textures/${slug}-1k.webp`)

export default function PlanetesPage() {
  return (
    <PageShell wide>
      <PageHeader surtitre="Étape 02" titre="Les planètes">
        Huit planètes, et deux planètes naines pour comparer. Les chiffres viennent des fiches de la NASA (NSSDCA).
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {PLANETS.map((p) => {
          const t = thumb(p.slug)
          return (
            <li key={p.slug}>
              <Link
                href={`/planetes/${p.slug}`}
                className="group block h-full rounded-xl border border-border bg-card/70 p-4 hover:border-primary/60"
              >
                <div
                  aria-hidden
                  className="mx-auto mb-3 aspect-square w-24 rounded-full shadow-[inset_-12px_-8px_24px_rgba(0,0,0,0.75)]"
                  style={
                    t
                      ? { backgroundImage: `url(${t})`, backgroundSize: "200% 100%", backgroundPosition: "30% 50%" }
                      : { background: p.slug === "pluton" ? "#c9b8a3" : "#8d8a86" }
                  }
                />
                <span className="block font-display text-xl font-semibold group-hover:text-primary">{p.nom}</span>
                <span className="block text-xs text-muted-foreground">{TYPE_LABEL[p.type]}</span>
                <span className="mt-2 block text-sm text-muted-foreground">
                  {p.chiffres.distanceSoleil !== null
                    ? `${formatNumber((p.chiffres.distanceSoleil * 1e6) / 149_597_870.7, 2)} UA du Soleil`
                    : `${formatNumber(p.chiffres.demiGrandAxeUA ?? NaN, 2)} UA du Soleil`}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <PageSources ids={["nasa-factsheet", "solar-system-scope"]} />
    </PageShell>
  )
}
