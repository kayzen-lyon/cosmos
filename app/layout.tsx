import type { Metadata, Viewport } from "next"
import { Atkinson_Hyperlegible, Bricolage_Grotesque, Instrument_Serif } from "next/font/google"
import { SiteHeader } from "@/components/site/site-header"
import { SITE } from "@/lib/nav"
import "./globals.css"

const body = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-body", display: "swap" })
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" })
/** Titres éditoriaux (h1, h2) : serif fine, une seule graisse, avec son italique. */
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" })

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
  formatDetection: { telephone: false, email: false, address: false },
  category: "education",
  authors: [{ name: SITE.editeur, url: SITE.editeurUrl }],
  publisher: SITE.editeur,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { title: SITE.nom, statusBarStyle: "black-translucent" },
}

export const viewport: Viewport = {
  themeColor: "#080a14",
  colorScheme: "dark",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${body.variable} ${display.variable} ${serif.variable}`}>
      <head>
        {/* Préconnexion aux serveurs qui fournissent les images affichées depuis leur origine. */}
        <link rel="preconnect" href="https://images-assets.nasa.gov" crossOrigin="" />
        <link rel="dns-prefetch" href="https://apod.nasa.gov" />
        <link rel="dns-prefetch" href="https://cdn.esahubble.org" />
        <link rel="dns-prefetch" href="https://cdn.esawebb.org" />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <SiteHeader />
        {children}
      </body>
    </html>
  )
}
