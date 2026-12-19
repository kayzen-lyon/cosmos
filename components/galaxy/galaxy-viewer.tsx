"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei"
import { Camera, Maximize, Pause, Play, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CameraControls, type OrbitControlsHandle } from "@/components/camera-controls"
import { Galaxy } from "./galaxy"
import { GalaxyControls, type Quality } from "./galaxy-controls"
import { GALAXY_PRESETS, type GalaxyShape } from "@/lib/galaxy-model"
import { useReducedMotion } from "@/hooks/use-reduced-motion"

const QUALITY_FACTOR: Record<Quality, number> = { high: 1, medium: 0.6, low: 0.3 }
const QUALITY_ORDER: Quality[] = ["low", "medium", "high"]

/**
 * Décale l'image de la caméra vers la droite (fraction de la largeur), sur grand écran seulement : la galaxie
 * se place à côté du texte d'ouverture au lieu de passer dessous. La rotation et le zoom restent centrés sur elle.
 */
function DecalageVue({ fraction }: { fraction: number }) {
  const camera = useThree((s) => s.camera)
  const { width, height } = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!("setViewOffset" in camera)) return
    const cam = camera as import("three").PerspectiveCamera
    if (fraction > 0 && width >= 1024) cam.setViewOffset(width, height, -width * fraction, 0, width, height)
    else cam.clearViewOffset()
    cam.updateProjectionMatrix()
    invalidate()
  }, [camera, width, height, fraction, invalidate])
  return null
}

export default function GalaxyViewer({
  initialShape = "spirale",
  showPresets = false,
  decalage = 0,
}: {
  initialShape?: GalaxyShape
  showPresets?: boolean
  /** Fraction de la largeur dont l'image est poussée vers la droite sur grand écran (accueil). */
  decalage?: number
}) {
  const reducedMotion = useReducedMotion()
  const [params, setParams] = useState(GALAXY_PRESETS[initialShape].params)
  const [autoRotateChoice, setAutoRotate] = useState<boolean | null>(null)
  const autoRotate = autoRotateChoice ?? !reducedMotion
  const [quality, setQuality] = useState<Quality>("high")
  const [qualityAuto, setQualityAuto] = useState(true)
  const controlsRef = useRef<OrbitControlsHandle | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const resetView = useCallback(() => controlsRef.current?.reset(), [])

  const screenshot = useCallback(() => {
    const canvas = containerRef.current?.querySelector("canvas")
    if (!canvas) return
    const link = document.createElement("a")
    link.download = `galaxie-vue-artiste-${Date.now()}.png`
    link.href = canvas.toDataURL("image/png")
    link.click()
  }, [])

  const fullscreen = useCallback(() => {
    if (!document.fullscreenElement) void containerRef.current?.requestFullscreen()
    else void document.exitFullscreen()
  }, [])

  // Raccourcis actifs seulement quand la scène a le focus (pour ne pas gêner la saisie ailleurs).
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key.toLowerCase()
    if (k === "r") resetView()
    else if (k === "s") screenshot()
    else if (k === "f") fullscreen()
    else if (k === "a") setAutoRotate(!autoRotate)
    else return
    e.preventDefault()
  }

  const adjusted = { ...params, count: Math.floor(params.count * QUALITY_FACTOR[quality]) }
  const step = (dir: 1 | -1) => {
    if (!qualityAuto) return
    setQuality((q) => QUALITY_ORDER[Math.min(2, Math.max(0, QUALITY_ORDER.indexOf(q) + dir))])
  }

  return (
    <div ref={containerRef} className="relative h-full w-full bg-black" tabIndex={0} onKeyDown={onKeyDown} aria-describedby="galaxie-aide">
      <Canvas camera={{ position: [6, 3, 6], fov: 70, near: 0.1, far: 1000 }} gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }} dpr={[1, 2]}>
        <color attach="background" args={["#000"]} />
        <PerformanceMonitor onIncline={() => step(1)} onDecline={() => step(-1)} />
        <AdaptiveDpr pixelated />
        <Galaxy {...adjusted} animate={!reducedMotion} />
        <CameraControls autoRotate={autoRotate} controlsRef={controlsRef} />
        <DecalageVue fraction={decalage} />
      </Canvas>

      <p id="galaxie-aide" className="sr-only">
        Scène 3D d&apos;une galaxie {GALAXY_PRESETS[params.shape].label.toLowerCase()} générée par ordinateur : vue d&apos;artiste, pas une
        carte. Glisser pour tourner, molette ou pincement pour zoomer. Raccourcis quand la scène a le focus : R réinitialiser, S capture, F
        plein écran, A rotation automatique.
      </p>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4">
        <div className="pointer-events-auto flex flex-wrap gap-2">
          <Button onClick={resetView} variant="secondary" size="sm">
            <RotateCcw className="mr-2 h-4 w-4" aria-hidden />
            Réinitialiser la vue
          </Button>
          <Button onClick={() => setAutoRotate(!autoRotate)} variant="secondary" size="sm" aria-pressed={autoRotate}>
            {autoRotate ? <Pause className="mr-2 h-4 w-4" aria-hidden /> : <Play className="mr-2 h-4 w-4" aria-hidden />}
            Rotation auto
          </Button>
          <Button onClick={screenshot} variant="secondary" size="sm">
            <Camera className="mr-2 h-4 w-4" aria-hidden />
            Capture
          </Button>
          <Button onClick={fullscreen} variant="secondary" size="sm">
            <Maximize className="mr-2 h-4 w-4" aria-hidden />
            Plein écran
          </Button>
        </div>
        <div className="pointer-events-auto">
          <GalaxyControls
            params={params}
            onChange={setParams}
            quality={quality}
            qualityAuto={qualityAuto}
            showPresets={showPresets}
            onQualityChange={(q) => {
              if (q === "auto") setQualityAuto(true)
              else {
                setQualityAuto(false)
                setQuality(q)
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}
