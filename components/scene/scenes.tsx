"use client"

import dynamic from "next/dynamic"
import { SceneLoading } from "./scene-frame"

/** Toutes les scènes 3D sont chargées côté client uniquement (pas de rendu serveur de WebGL). */
export const GalaxyViewer = dynamic(() => import("@/components/galaxy/galaxy-viewer"), {
  ssr: false,
  loading: () => <SceneLoading texte="Génération de la galaxie…" />,
})
