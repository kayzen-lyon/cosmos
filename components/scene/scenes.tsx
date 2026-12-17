"use client"

import dynamic from "next/dynamic"
import { SceneLoading } from "./scene-frame"

/** Toutes les scènes 3D sont chargées côté client uniquement (pas de rendu serveur de WebGL). */
export const GalaxyViewer = dynamic(() => import("@/components/galaxy/galaxy-viewer"), {
  ssr: false,
  loading: () => <SceneLoading texte="Génération de la galaxie…" />,
})

export const SolarSystemExplorer = dynamic(() => import("@/components/solar-system/solar-system-explorer"), {
  ssr: false,
  loading: () => <SceneLoading texte="Calcul des positions des planètes…" />,
})

export const PlanetGlobe = dynamic(() => import("@/components/planets/planet-globe"), {
  ssr: false,
  loading: () => <SceneLoading texte="Chargement du globe…" />,
})

export const SkyExplorer = dynamic(() => import("@/components/sky/sky-explorer"), {
  ssr: false,
  loading: () => <SceneLoading texte="Chargement du ciel…" />,
})

export const NeighborhoodViewer = dynamic(() => import("@/components/neighborhood/neighborhood-viewer"), {
  ssr: false,
  loading: () => <SceneLoading texte="Placement des étoiles voisines…" />,
})
