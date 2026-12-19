import type { MetadataRoute } from "next"
import { SITE } from "@/lib/nav"

/** Manifeste d'application web : nom et icônes affichés quand le site est ajouté à l'écran d'accueil. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.nom} by ${SITE.editeur}`,
    short_name: SITE.nom,
    description: SITE.description,
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    dir: "ltr",
    categories: ["education", "science"],
    background_color: "#080a14",
    theme_color: "#080a14",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Système solaire", url: "/systeme-solaire", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Le ciel étoilé", url: "/ciel", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Quiz", url: "/quiz", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  }
}
