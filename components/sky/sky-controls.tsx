"use client"

import { useEffect, useRef, type MutableRefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import type * as THREE from "three"

export interface View {
  yaw: number // radians, = ascension droite regardée
  pitch: number // radians, = déclinaison regardée
  fov: number // degrés
}

const clampPitch = (p: number) => Math.max(-Math.PI / 2 + 0.001, Math.min(Math.PI / 2 - 0.001, p))
export const clampFov = (f: number) => Math.max(8, Math.min(100, f))

/**
 * Contrôles « regarder autour de soi » depuis le centre de la sphère céleste :
 * glisser pour tourner, molette ou pincement pour zoomer (champ de vue), flèches et +/− au clavier (gérés par le parent).
 * `goal` permet d'animer la vue vers une cible (recherche).
 */
export function SkyControls({ view, goal }: { view: MutableRefObject<View>; goal: MutableRefObject<View | null> }) {
  const { camera, gl } = useThree()
  const drag = useRef<{ x: number; y: number } | null>(null)
  const pinch = useRef<number | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())

  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = "none"
    const down = (e: PointerEvent) => {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.current.size === 1) drag.current = { x: e.clientX, y: e.clientY }
      goal.current = null
    }
    const move = (e: PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.current.size === 2) {
        const [a, b] = [...pointers.current.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinch.current) view.current.fov = clampFov(view.current.fov * (pinch.current / d))
        pinch.current = d
        return
      }
      if (!drag.current) return
      const k = ((view.current.fov / el.clientHeight) * Math.PI) / 180
      view.current.yaw += (e.clientX - drag.current.x) * k
      view.current.pitch = clampPitch(view.current.pitch + (e.clientY - drag.current.y) * k)
      drag.current = { x: e.clientX, y: e.clientY }
    }
    const up = (e: PointerEvent) => {
      pointers.current.delete(e.pointerId)
      pinch.current = null
      drag.current = pointers.current.size === 1 ? [...pointers.current.values()][0] : null
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      view.current.fov = clampFov(view.current.fov * (1 + Math.sign(e.deltaY) * 0.08))
      goal.current = null
    }
    el.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    el.addEventListener("wheel", wheel, { passive: false })
    return () => {
      el.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      el.removeEventListener("wheel", wheel)
    }
  }, [gl, view, goal])

  useFrame(() => {
    const v = view.current
    const g = goal.current
    if (g) {
      // Chemin le plus court en ascension droite.
      let dy = g.yaw - v.yaw
      dy = Math.atan2(Math.sin(dy), Math.cos(dy))
      v.yaw += dy * 0.12
      v.pitch += (g.pitch - v.pitch) * 0.12
      v.fov += (g.fov - v.fov) * 0.12
      if (Math.abs(dy) < 1e-4 && Math.abs(g.pitch - v.pitch) < 1e-4 && Math.abs(g.fov - v.fov) < 0.01) goal.current = null
    }
    const cam = camera as THREE.PerspectiveCamera
    if (Math.abs(cam.fov - v.fov) > 1e-3) {
      cam.fov = v.fov
      cam.updateProjectionMatrix()
    }
    const cp = Math.cos(v.pitch)
    cam.lookAt(cp * Math.cos(v.yaw), Math.sin(v.pitch), -cp * Math.sin(v.yaw))
  })
  return null
}
