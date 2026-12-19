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

const thumb = (slug: string) => `/textures/${slug}-1k.webp`

export default function PlanetesPage() {
  return (
    <PageShell wide>
      <PageHeader surtitre="Étape 02" titre="Les planètes">
        Huit planètes, et deux planètes naines pour comparer. Les chiffres viennent des fiches de la NASA (NSSDCA).
      </PageHeader>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-carte border border-hairline bg-[hsl(var(--hairline))] lg:grid-cols-5">
        {PLANETS.map((p, i) => {
          const t = thumb(p.slug)
          return (
            <li key={p.slug} className="bg-background">
              <Link
                href={`/planetes/${p.slug}`}
                className="group relative flex h-full flex-col overflow-hidden p-5 transition-colors duration-500 hover:bg-card sm:p-6"
              >
                <span className="font-mono text-[0.6875rem] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <div className="relative mx-auto my-6 aspect-square w-[min(9rem,70%)]">
                  {/* Halo de lumière derrière le globe, révélé au survol. */}
                  <div
                    aria-hidden
                    className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,hsl(var(--foreground)/0.12),transparent_65%)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                  />
                  <div
                    aria-hidden
                    className="relative h-full w-full rounded-full shadow-[inset_-18px_-10px_32px_rgba(0,0,0,0.85),inset_4px_3px_10px_rgba(255,255,255,0.12)] transition-transform duration-700 ease-sortie group-hover:scale-[1.06]"
                    style={
                      t
                        ? { backgroundImage: `url(${t})`, backgroundSize: "200% 100%", backgroundPosition: "30% 50%" }
                        : { background: p.slug === "pluton" ? "#c9b8a3" : "#8d8a86" }
                    }
                  />
                </div>
                <span className="mt-auto block font-serif text-3xl leading-none tracking-tight">{p.nom}</span>
                <span className="mt-2 block text-xs text-muted-foreground">{TYPE_LABEL[p.type]}</span>
                <span className="mt-3 block border-t border-hairline pt-3 font-mono text-xs text-muted-foreground">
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
