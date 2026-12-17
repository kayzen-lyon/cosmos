"use client"

import { useMemo, useRef, type RefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"

export interface SceneLabel {
  key: string
  position: [number, number, number]
  text: string
  className?: string
  onClick?: () => void
}

/**
 * Étiquettes HTML nombreuses et légères : une seule couche DOM (hors Canvas) dont les éléments
 * sont repositionnés à chaque image par <LabelProjector> (dans le Canvas). Évite de créer une racine React par étiquette.
 */
export function LabelLayer({ labels, layerRef }: { labels: SceneLabel[]; layerRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {labels.map((l) =>
        l.onClick ? (
          <button key={l.key} type="button" tabIndex={-1} onClick={l.onClick} className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap ${l.className ?? ""}`} style={{ display: "none" }}>
            {l.text}
          </button>
        ) : (
          <span key={l.key} className={`absolute left-0 top-0 whitespace-nowrap ${l.className ?? ""}`} style={{ display: "none" }}>
            {l.text}
          </span>
        ),
      )}
    </div>
  )
}

export function LabelProjector({ labels, layerRef, offset = [0, 0] }: { labels: SceneLabel[]; layerRef: RefObject<HTMLDivElement | null>; offset?: [number, number] }) {
  const { camera, size } = useThree()
  const vecs = useMemo(() => labels.map((l) => new THREE.Vector3(...l.position)), [labels])
  const tmp = useRef(new THREE.Vector3())
  const dir = useRef(new THREE.Vector3())
  useFrame(() => {
    const layer = layerRef.current
    if (!layer) return
    camera.getWorldDirection(dir.current)
    const nodes = layer.children
    for (let i = 0; i < vecs.length && i < nodes.length; i++) {
      const el = nodes[i] as HTMLElement
      const v = tmp.current.copy(vecs[i])
      const toPoint = v.clone().sub(camera.position)
      if (toPoint.dot(dir.current) <= 0) {
        el.style.display = "none"
        continue
      }
      v.project(camera)
      if (Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) {
        el.style.display = "none"
        continue
      }
      const x = ((v.x + 1) / 2) * size.width + offset[0]
      const y = ((1 - v.y) / 2) * size.height + offset[1]
      el.style.display = ""
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`
    }
  })
  return null
}
