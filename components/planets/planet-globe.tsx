"use client"

import { Suspense, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import type * as THREE from "three"
import { Clouds, Rings, TexturedSphere } from "@/components/solar-system/bodies"
import { BODIES } from "@/lib/solar-system"
import { useReducedMotion } from "@/hooks/use-reduced-motion"


function Spinning({ children, animate, tilt }: { children: React.ReactNode; animate: boolean; tilt: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_, d) => {
    if (animate && ref.current) ref.current.rotation.y += d * 0.15
  })
  return (
    <group rotation={[0, 0, tilt]}>
      <group ref={ref}>{children}</group>
    </group>
  )
}

/** Globe 3D d'une planète. `obliquite` : inclinaison de l'axe en degrés (NASA Fact Sheet). */
export default function PlanetGlobe({ slug, obliquite }: { slug: string; obliquite: number | null }) {
  const reduced = useReducedMotion()
  // Cérès n'est pas dans BODIES (pas de position calculée dans la scène du Système solaire) : sa texture est nommée d'après son identifiant.
  const texture = BODIES.find((b) => b.id === slug)?.texture ?? (slug === "ceres" ? "ceres" : undefined)
  const radius = 1.6
  const tilt = ((obliquite ?? 0) * Math.PI) / 180

  return (
    <Canvas camera={{ position: slug === "saturne" ? [0, 3.2, 8.6] : [0, 0.6, 4.6], fov: 45 }} dpr={[1, 2]} gl={{ alpha: false }}>
      <color attach="background" args={["#000"]} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[5, 2, 4]} intensity={2.2} />
      <Suspense fallback={null}>
        <Spinning animate={!reduced} tilt={tilt}>
          {texture ? (
            <TexturedSphere texture={texture} radius={radius} hd />
          ) : (
            <mesh>
              <sphereGeometry args={[radius, 64, 64]} />
              <meshStandardMaterial color="#999" roughness={1} />
            </mesh>
          )}
          {slug === "terre" && <Clouds radius={radius} hd />}
          {slug === "saturne" && <Rings radius={radius} hd />}
        </Spinning>
      </Suspense>
      <OrbitControls enablePan={false} minDistance={2.5} maxDistance={12} />
    </Canvas>
  )
}
