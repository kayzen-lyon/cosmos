"use client"

import type { ComponentRef, RefObject } from "react"
import { OrbitControls as DreiOrbitControls } from "@react-three/drei"

export type OrbitControlsHandle = ComponentRef<typeof DreiOrbitControls>

interface CameraControlsProps {
  autoRotate: boolean
  controlsRef: RefObject<OrbitControlsHandle | null>
  minDistance?: number
  maxDistance?: number
}

export function CameraControls({ autoRotate, controlsRef, minDistance = 2, maxDistance = 50 }: CameraControlsProps) {
  return (
    <DreiOrbitControls
      ref={controlsRef}
      makeDefault
      enablePan
      enableZoom
      enableRotate
      minDistance={minDistance}
      maxDistance={maxDistance}
      autoRotate={autoRotate}
      autoRotateSpeed={0.3}
      enableDamping
      dampingFactor={0.05}
    />
  )
}
