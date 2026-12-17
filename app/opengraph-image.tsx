import { ImageResponse } from "next/og"
import { SITE } from "@/lib/nav"

export const alt = `${SITE.nom} — ${SITE.slogan}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** Image de partage générée (aucune photo réutilisée) : fond étoilé dessiné avec des points pseudo-aléatoires. */
export default function OpengraphImage() {
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const stars = Array.from({ length: 140 }, () => ({ x: rnd() * 1200, y: rnd() * 630, r: rnd() * 2 + 0.5, o: rnd() * 0.7 + 0.3 }))
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "#080a14",
        color: "#f1f2f6",
        fontFamily: "sans-serif",
      }}
    >
      {stars.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: 999,
            background: "#fff",
            opacity: s.o,
          }}
        />
      ))}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, gap: 24 }}>
        <div style={{ fontSize: 32, color: "#f5b642", letterSpacing: 6 }}>COSMOS</div>
        <div style={{ fontSize: 68, fontWeight: 700, maxWidth: 900, lineHeight: 1.1 }}>{SITE.slogan}</div>
        <div style={{ fontSize: 28, color: "#9aa3b8" }}>Site éducatif · scènes 3D · données ouvertes et sourcées</div>
      </div>
    </div>,
    size,
  )
}
