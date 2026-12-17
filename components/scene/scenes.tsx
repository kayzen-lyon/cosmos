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
