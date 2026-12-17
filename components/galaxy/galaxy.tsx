"use client"

import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { generateGalaxy, type GalaxyParams } from "@/lib/galaxy-model"

interface GalaxyProps extends GalaxyParams {
  /** Rotation lente sur elle-même ; désactivée si l'utilisateur préfère réduire les animations. */
  animate?: boolean
}

export function Galaxy({ animate = true, ...params }: GalaxyProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const { shape, count, radius, branches, spin, randomness, randomnessPower, insideColor, outsideColor, seed } = params

  const { positions, colors } = useMemo(
    () => generateGalaxy({ shape, count, size: 0, radius, branches, spin, randomness, randomnessPower, insideColor, outsideColor, seed }),
    [shape, count, radius, branches, spin, randomness, randomnessPower, insideColor, outsideColor, seed],
  )

  useFrame((_, delta) => {
    if (animate && pointsRef.current) pointsRef.current.rotation.y += delta * 0.02
  })

  return (
    <points ref={pointsRef} key={`${shape}-${count}`}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={params.size} sizeAttenuation depthWrite={false} vertexColors blending={THREE.AdditiveBlending} />
    </points>
  )
}
