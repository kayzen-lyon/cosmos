import { readFileSync } from "node:fs"
import path from "node:path"
import { ImageResponse } from "next/og"
import { SITE } from "@/lib/nav"

export const alt = `${SITE.nom} by KAYZEN — ${SITE.slogan}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const image = (fichier: string) =>
  `data:image/png;base64,${readFileSync(path.join(process.cwd(), "public", "brand", fichier)).toString("base64")}`

/** Image de partage (Facebook, LinkedIn, X, messageries) : le logo Kosmos sur le fond clair de la charte. */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 56,
        padding: "0 72px",
        background: "radial-gradient(circle at 28% 45%, #ffffff 0%, #f4f5f9 55%, #e9ebf1 100%)",
        color: "#1b2740",
        fontFamily: "sans-serif",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image("kosmos-embleme.png")} width={500} height={356} alt="" />
      <div style={{ display: "flex", flexDirection: "column", gap: 22, flex: 1 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image("kosmos-wordmark.png")} width={360} height={110} alt="" />
        <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.15 }}>{SITE.slogan}</div>
        <div style={{ fontSize: 24, color: "#5b6478", lineHeight: 1.35 }}>Site éducatif · scènes 3D · données ouvertes et sourcées</div>
        <div style={{ fontSize: 24, color: "#c25a2c", fontWeight: 700 }}>kosmos.kayzen-lyon.com</div>
      </div>
    </div>,
    size,
  )
}
