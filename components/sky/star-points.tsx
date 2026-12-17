"use client"

import { useMemo } from "react"
import * as THREE from "three"
import { bvToRgb, magnitudeToSize, radecToVector } from "@/lib/stars"

const vertexShader = /* glsl */ `
  attribute float size;
  attribute vec3 color;
  varying vec3 vColor;
  uniform float uScale;
  void main() {
    vColor = color;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uScale;
    gl_Position = projectionMatrix * mv;
  }
`
const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a);
  }
`

export interface StarPoint {
  ra: number
  dec: number
  mag: number
  ci: number | null
}

/**
 * Étoiles placées sur une sphère de rayon donné (directions réelles, distance non représentée).
 * Taille selon la magnitude apparente, couleur selon l'indice B-V.
 */
export function StarPoints({ stars, radius = 100, scale = 1.6, limit = 6.5 }: { stars: StarPoint[]; radius?: number; scale?: number; limit?: number }) {
  const geometry = useMemo(() => {
    const visible = stars.filter((s) => s.mag <= limit)
    const pos = new Float32Array(visible.length * 3)
    const col = new Float32Array(visible.length * 3)
    const size = new Float32Array(visible.length)
    visible.forEach((s, i) => {
      const v = radecToVector(s.ra, s.dec, radius)
      pos.set(v, i * 3)
      col.set(bvToRgb(s.ci), i * 3)
      size[i] = magnitudeToSize(s.mag, limit)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    g.setAttribute("color", new THREE.BufferAttribute(col, 3))
    g.setAttribute("size", new THREE.BufferAttribute(size, 1))
    return g
  }, [stars, radius, limit])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { uScale: { value: scale } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [scale],
  )

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
