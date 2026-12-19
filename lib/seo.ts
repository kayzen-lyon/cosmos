import type { Metadata } from "next"
import { SITE } from "@/lib/nav"

/**
 * Métadonnées d'une page : titre, description, adresse canonique, et les mêmes valeurs pour les aperçus
 * Open Graph (Facebook, LinkedIn…) et X. L'objet openGraph d'une page remplace celui du gabarit :
 * on y remet donc le nom du site, la langue et le type.
 */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const titreComplet = `${title} — ${SITE.nom}`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "fr_FR", siteName: SITE.nom, url: path, title: titreComplet, description },
    twitter: { card: "summary_large_image", title: titreComplet, description },
  }
}

const absolu = (path: string) => new URL(path, SITE.url).toString()

/** Fil d'Ariane au format schema.org (BreadcrumbList), pour les résultats des moteurs de recherche. */
export function breadcrumbLd(etapes: { nom: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ nom: "Accueil", path: "/" }, ...etapes].map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: e.nom,
      item: absolu(e.path),
    })),
  }
}

/** Le site et son éditeur, déclarés une fois dans le gabarit. */
export function siteLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE.editeurUrl}#organisation`,
      name: SITE.editeur,
      url: SITE.editeurUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${absolu("/")}#site`,
      name: SITE.nom,
      alternateName: `${SITE.nom} by ${SITE.editeur}`,
      url: absolu("/"),
      description: SITE.description,
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE.editeurUrl}#organisation` },
    },
  ]
}

export { absolu }
