import type { MetadataRoute } from "next"
import { OUTILS, PARCOURS, SITE } from "@/lib/nav"
import { PLANETS } from "@/lib/planets"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", ...PARCOURS.map((p) => p.href), ...OUTILS.map((o) => o.href), ...PLANETS.map((p) => `/planetes/${p.slug}`)]
  return pages.map((href) => ({
    url: new URL(href, SITE.url).toString(),
    changeFrequency: href === "/image-du-jour" || href === "/asteroides" ? "daily" : "monthly",
    priority: href === "/" ? 1 : 0.7,
  }))
}
