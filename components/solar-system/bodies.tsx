"use client"

import { useMemo, useRef, type MutableRefObject } from "react"
import { useFrame, useLoader } from "@react-three/fiber"
import { Html, Line } from "@react-three/drei"
import * as THREE from "three"
import { getPlanet } from "@/lib/planets"
import { heliocentricEcliptic, orbitPoints, sceneRadius, sunSceneRadius, toScene, type BodyInfo, type ScaleMode } from "@/lib/solar-system"

const texUrl = (name: string, hd: boolean) => `/textures/${name}-${hd ? "2k" : "1k"}.webp`

/** Inclinaison de l'axe (obliquité), en radians, d'après la NASA Planetary Fact Sheet. */
function obliquityRad(id: string): number {
  const o = getPlanet(id)?.chiffres.obliquite
  return o === null || o === undefined ? 0 : (o * Math.PI) / 180
}

export function Sun({ mode, onSelect, hd }: { mode: ScaleMode; onSelect: () => void; hd: boolean }) {
  const map = useLoader(THREE.TextureLoader, texUrl("soleil", hd))
  map.colorSpace = THREE.SRGBColorSpace
  const r = sunSceneRadius(mode)
  return (
    <group>
      <mesh onClick={(e) => (e.stopPropagation(), onSelect())}>
        <sphereGeometry args={[r, 48, 48]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 0]} intensity={2.6} decay={0} />
      <Label position={[0, r * 1.25, 0]} text="Soleil" onSelect={onSelect} />
    </group>
  )
}

function Label({ position, text, onSelect, selected }: { position: [number, number, number]; text: string; onSelect: () => void; selected?: boolean }) {
  return (
    <Html position={position} center zIndexRange={[10, 0]} style={{ pointerEvents: "auto" }}>
      <button
        type="button"
        onClick={onSelect}
        className={`whitespace-nowrap rounded px-1.5 py-0.5 text-xs backdrop-blur-sm transition-colors ${
          selected ? "bg-primary text-primary-foreground" : "bg-black/50 text-white hover:bg-black/80"
        }`}
      >
        {text}
      </button>
    </Html>
  )
}

export function Rings({ radius, hd }: { radius: number; hd: boolean }) {
  const tex = useLoader(THREE.TextureLoader, texUrl("saturne-anneaux", hd))
  tex.colorSpace = THREE.SRGBColorSpace
  const geometry = useMemo(() => {
    // Anneaux de Saturne : du bord interne de l'anneau C (~74 500 km) au bord externe de l'anneau A (~136 800 km),
    // rapportés au rayon équatorial (60 268 km). Le bandeau de texture est replaqué radialement.
    const inner = radius * (74_500 / 60_268)
    const outer = radius * (136_800 / 60_268)
    const g = new THREE.RingGeometry(inner, outer, 128, 1)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5)
    }
    return g
  }, [radius])
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial map={tex} transparent side={THREE.DoubleSide} depthWrite={false} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.35} />
    </mesh>
  )
}

export function TexturedSphere({ texture, radius, hd }: { texture: string; radius: number; hd: boolean }) {
  const map = useLoader(THREE.TextureLoader, texUrl(texture, hd))
  map.colorSpace = THREE.SRGBColorSpace
  return (
    <mesh>
      <sphereGeometry args={[radius, 48, 48]} />
      <meshStandardMaterial map={map} roughness={0.9} metalness={0} />
    </mesh>
  )
}

export function Clouds({ radius, hd }: { radius: number; hd: boolean }) {
  const map = useLoader(THREE.TextureLoader, texUrl("terre-nuages", hd))
  return (
    <mesh>
      <sphereGeometry args={[radius * 1.01, 48, 48]} />
      <meshStandardMaterial alphaMap={map} transparent depthWrite={false} color="white" />
    </mesh>
  )
}

export interface PlanetProps {
  info: BodyInfo
  mode: ScaleMode
  timeRef: MutableRefObject<number>
  selected: boolean
  onSelect: () => void
  hd: boolean
  groupRef?: (g: THREE.Group | null) => void
}

/** Planète positionnée à chaque image d'après Astronomy Engine. */
export function Planet({ info, mode, timeRef, selected, onSelect, hd, groupRef }: PlanetProps) {
  const group = useRef<THREE.Group>(null)
  const radius = sceneRadius(info.diametreKm, mode)

  useFrame(() => {
    if (!group.current) return
    const p = toScene(heliocentricEcliptic(info.body, new Date(timeRef.current)), mode)
    group.current.position.set(p[0], p[1], p[2])
  })

  return (
    <group
      ref={(g) => {
        group.current = g
        groupRef?.(g)
      }}
    >
      <group rotation={[0, 0, obliquityRad(info.id)]} onClick={(e) => (e.stopPropagation(), onSelect())}>
        {info.texture ? (
          <TexturedSphere texture={info.texture} radius={radius} hd={hd} />
        ) : (
          <mesh>
            <sphereGeometry args={[radius, 32, 32]} />
            <meshStandardMaterial color={info.couleur} roughness={1} />
          </mesh>
        )}
        {info.id === "terre" && <Clouds radius={radius} hd={hd} />}
        {info.id === "saturne" && <Rings radius={radius} hd={hd} />}
        {/* Zone de clic invisible, plus grande que la planète, pour faciliter la sélection. */}
        <mesh visible={false}>
          <sphereGeometry args={[Math.max(radius * 2, mode === "reelle" ? 0.6 : 0.8), 8, 8]} />
        </mesh>
      </group>
      <Label position={[0, mode === "reelle" ? 0 : radius * 1.4 + 0.3, 0]} text={info.nom} onSelect={onSelect} selected={selected} />
    </group>
  )
}

export function Orbit({ info, mode, epoch }: { info: BodyInfo; mode: ScaleMode; epoch: number }) {
  const points = useMemo(() => orbitPoints(info, new Date(epoch), mode), [info, mode, epoch])
  return <Line points={points} color={info.planeteNaine ? "#7c7c8a" : info.couleur} lineWidth={1} transparent opacity={0.45} dashed={info.planeteNaine} dashSize={0.6} gapSize={0.4} />
}
