import type { Metadata, Viewport } from "next"
import { Atkinson_Hyperlegible, Bricolage_Grotesque } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { SiteHeader } from "@/components/site/site-header"
import { SITE } from "@/lib/nav"
import "./globals.css"

const body = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-body", display: "swap" })
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.nom} — ${SITE.slogan}`, template: `%s — ${SITE.nom}` },
  description: SITE.description,
  applicationName: SITE.nom,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE.nom,
    title: SITE.nom,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
}

export const viewport: Viewport = {
  themeColor: "#080a14",
  colorScheme: "dark",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${body.variable} ${display.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <SiteHeader />
        {children}
        {/* Mesure d'audience sans cookie (Vercel Web Analytics), active uniquement en production. */}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
