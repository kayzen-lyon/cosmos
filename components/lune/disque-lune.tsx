"use client"

import { useEffect, useRef, useState } from "react"
import { appliquer, inverser, orientation, versVecteur, type Mat3, type PointLunaire, type Vec3 } from "@/lib/lune"

interface Texture {
  w: number
  h: number
  data: Uint8ClampedArray
}

/** Table de conversion sRGB vers lumière linéaire, et l'inverse sur 4096 niveaux. */
const VERS_LIN = new Float32Array(256).map((_, i) => {
  const c = i / 255
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
})
const VERS_SRGB = new Uint8ClampedArray(4096).map((_, i) => {
  const c = i / 4095
  return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055))
})

const textures = new Map<string, Promise<Texture>>()

/** Texture de la Lune (carte équirectangulaire centrée sur la longitude 0), chargée une seule fois par page. */
function chargerTexture(src: string): Promise<Texture> {
  let p = textures.get(src)
  if (!p) {
    p = new Promise((ok, ko) => {
      const img = new Image()
      img.decoding = "async"
      img.onload = () => {
        const c = document.createElement("canvas")
        c.width = img.naturalWidth
        c.height = img.naturalHeight
        const ctx = c.getContext("2d", { willReadFrequently: true })
        if (!ctx) return ko(new Error("Canvas 2D indisponible"))
        ctx.drawImage(img, 0, 0)
        ok({ w: c.width, h: c.height, data: ctx.getImageData(0, 0, c.width, c.height).data })
      }
      img.onerror = () => ko(new Error("Texture de la Lune introuvable"))
      img.src = src
    })
    textures.set(src, p)
  }
  return p
}

/**
 * Dessine le disque lunaire pixel par pixel : chaque point de l'écran est ramené sur la sphère, puis sur la carte.
 * L'éclairage suit la loi de Lommel-Seeliger, bien adaptée au sol lunaire (le disque plein n'est presque pas assombri au bord,
 * contrairement à une boule mate) ; `cendree` ajoute la faible lumière renvoyée par la Terre sur la partie dans l'ombre.
 */
function dessiner(ctx: CanvasRenderingContext2D, N: number, tex: Texture, R: Mat3, soleil: Vec3 | null, cendree: boolean) {
  const img = ctx.createImageData(N, N)
  const out = img.data
  const { w, h, data } = tex
  const L = soleil ? appliquer(R, soleil) : null
  // La lumière cendrée suit la « phase de la Terre » vue de la Lune : forte près de la nouvelle lune, nulle à la pleine lune.
  const terre = cendree && L ? 0.012 * Math.pow((1 - L[2]) / 2, 1.5) : 0
  for (let j = 0; j < N; j++) {
    const sy = 1 - (2 * (j + 0.5)) / N
    for (let i = 0; i < N; i++) {
      const sx = (2 * (i + 0.5)) / N - 1
      const r2 = sx * sx + sy * sy
      if (r2 > 1) continue
      const sz = Math.sqrt(1 - r2)
      const [bx, by, bz] = inverser([sx, sy, sz], R)
      const lon = Math.atan2(-bz, bx)
      const lat = Math.asin(by > 1 ? 1 : by < -1 ? -1 : by)
      const u = Math.min(w - 1, Math.floor((lon / (2 * Math.PI) + 0.5) * w))
      const v = Math.min(h - 1, Math.floor((0.5 - lat / Math.PI) * h))
      const k = (v * w + u) * 4
      let f = 1
      if (L) {
        const mu0 = sx * L[0] + sy * L[1] + sz * L[2]
        // Terminateur adouci sur 0,6° : le relief et le diamètre du Soleil rendent la limite progressive.
        const t = Math.min(1, Math.max(0, (mu0 + 0.01) / 0.02))
        f = mu0 > 0 ? (2 * mu0) / (mu0 + sz) : 0
        f = f * t + terre * (1 - t)
      }
      const o = (j * N + i) * 4
      out[o] = VERS_SRGB[Math.min(4095, (VERS_LIN[data[k]] * f * 4095) | 0)]
      out[o + 1] = VERS_SRGB[Math.min(4095, (VERS_LIN[data[k + 1]] * f * 4095) | 0)]
      out[o + 2] = VERS_SRGB[Math.min(4095, (VERS_LIN[data[k + 2]] * f * 4095) | 0)]
      // Bord du disque lissé sur un pixel.
      out[o + 3] = Math.min(255, Math.max(0, (1 - Math.sqrt(r2)) * N * 0.5 * 255))
    }
  }
  ctx.putImageData(img, 0, 0)
}

export interface VueLune {
  centre: PointLunaire
  anglePole: number
  /** Point subsolaire ; null = disque éclairé de face, sans ombre (atlas). */
  soleil: PointLunaire | null
}

/** Disque lunaire rendu dans un canevas carré, à la taille de son conteneur. */
export function DisqueLune({
  vue,
  label,
  cendree = true,
  resolution = 1,
  className = "",
  texture = "/textures/lune-2k.webp",
}: {
  vue: VueLune
  label: string
  cendree?: boolean
  /** Fraction de la résolution de l'écran (pour un rendu rapide pendant un glissement). */
  resolution?: number
  className?: string
  texture?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [tex, setTex] = useState<Texture | null>(null)
  const [taille, setTaille] = useState(0)

  useEffect(() => {
    let vivant = true
    chargerTexture(texture).then((t) => vivant && setTex(t), () => {})
    return () => {
      vivant = false
    }
  }, [texture])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new ResizeObserver(([e]) => setTaille(e.contentRect.width))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el || !tex || taille === 0) return
    const N = Math.max(32, Math.min(1100, Math.round(taille * Math.min(2, window.devicePixelRatio || 1) * resolution)))
    el.width = N
    el.height = N
    const ctx = el.getContext("2d")
    if (!ctx) return
    dessiner(ctx, N, tex, orientation(vue.centre, vue.anglePole), vue.soleil ? versVecteur(vue.soleil) : null, cendree)
  }, [tex, taille, vue.centre.lon, vue.centre.lat, vue.anglePole, vue.soleil?.lon, vue.soleil?.lat, cendree, resolution]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={`block aspect-square w-full ${tex ? "" : "animate-pulse rounded-full bg-foreground/5"} ${className}`}
    />
  )
}
