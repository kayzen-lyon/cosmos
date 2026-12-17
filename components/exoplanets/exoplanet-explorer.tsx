"use client"

import { useDeferredValue, useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceDot,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useData } from "@/hooks/use-data"
import { ExoplanetsFileSchema, type ExoplanetRow } from "@/lib/data-schemas"
import { METHODES_PRINCIPALES, countByYear, methodeFr } from "@/lib/exoplanets"
import { formatNumber, pcToLy } from "@/lib/units"

/** Palette catégorielle (pas d'ordre cyclé), étapes « sombres » validées pour un fond foncé ; gris neutre pour « Autres ». */
const COULEURS: Record<string, string> = {
  Transit: "#338ced",
  "Radial Velocity": "#e76624",
  Microlensing: "#00a888",
  Imaging: "#d28e05",
  Autres: "#8a8f9c",
}
const AXE = { stroke: "#8a8f9c", fontSize: 12 }
const TOOLTIP_STYLE = { background: "#0b0e1a", border: "1px solid #2a3042", borderRadius: 8, color: "#e6e8ef" }

type Tri = "annee" | "nom" | "periode" | "rayon" | "distance"
const PAR_PAGE = 25

export default function ExoplanetExplorer() {
  const { data, error } = useData("/data/exoplanets.json", ExoplanetsFileSchema)
  const [methode, setMethode] = useState("toutes")
  const [recherche, setRecherche] = useState("")
  const [tri, setTri] = useState<Tri>("annee")
  const [desc, setDesc] = useState(true)
  const [page, setPage] = useState(0)
  const q = useDeferredValue(recherche.trim().toLowerCase())

  const methodes = useMemo(() => {
    if (!data) return []
    const c = new Map<string, number>()
    for (const p of data.planetes) c.set(p[2], (c.get(p[2]) ?? 0) + 1)
    return [...c.entries()].sort((a, b) => b[1] - a[1])
  }, [data])

  const filtrees = useMemo(() => {
    if (!data) return []
    return data.planetes.filter(
      (p) => (methode === "toutes" || p[2] === methode) && (!q || p[0].toLowerCase().includes(q) || p[1].toLowerCase().includes(q)),
    )
  }, [data, methode, q])

  const parAnnee = useMemo(() => countByYear(filtrees), [filtrees])

  const nuage = useMemo(() => {
    const groupes: Record<string, { x: number; y: number; nom: string }[]> = { Transit: [], "Radial Velocity": [], Autres: [] }
    for (const p of filtrees) {
      if (p[4] === null || p[5] === null || p[4] <= 0 || p[5] <= 0) continue
      const k = p[2] === "Transit" || p[2] === "Radial Velocity" ? p[2] : "Autres"
      groupes[k].push({ x: p[4], y: p[5], nom: p[0] })
    }
    return groupes
  }, [filtrees])
  const nbNuage = Object.values(nuage).reduce((s, g) => s + g.length, 0)

  const triees = useMemo(() => {
    const idx: Record<Tri, number> = { nom: 0, annee: 3, periode: 4, rayon: 5, distance: 7 }
    const i = idx[tri]
    return [...filtrees].sort((a, b) => {
      const va = a[i] as string | number | null
      const vb = b[i] as string | number | null
      if (va === null) return 1
      if (vb === null) return -1
      const c = typeof va === "string" ? va.localeCompare(vb as string, "fr") : va - (vb as number)
      return desc ? -c : c
    })
  }, [filtrees, tri, desc])

  if (error) return <p role="alert">Impossible de charger le catalogue : {error}</p>
  if (!data) return <p role="status">Chargement du catalogue d&apos;exoplanètes…</p>

  const pages = Math.max(1, Math.ceil(triees.length / PAR_PAGE))
  const p0 = Math.min(page, pages - 1)
  const visibles = triees.slice(p0 * PAR_PAGE, (p0 + 1) * PAR_PAGE)

  const trier = (t: Tri) => {
    if (t === tri) setDesc((d) => !d)
    else {
      setTri(t)
      setDesc(t !== "nom")
    }
    setPage(0)
  }
  const enTete = (t: Tri, label: string, droite = false) => (
    <th scope="col" className={`p-2 ${droite ? "text-right" : ""}`} aria-sort={tri === t ? (desc ? "descending" : "ascending") : "none"}>
      <button type="button" onClick={() => trier(t)} className="underline-offset-2 hover:underline">
        {label} {tri === t ? (desc ? "↓" : "↑") : ""}
      </button>
    </th>
  )

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-card/60 p-4">
        <label className="flex flex-col gap-1 text-sm">
          Méthode de détection
          <select
            value={methode}
            onChange={(e) => {
              setMethode(e.target.value)
              setPage(0)
            }}
            className="rounded-md border border-border bg-background px-2 py-1.5"
          >
            <option value="toutes">Toutes ({formatNumber(data.planetes.length, 0)})</option>
            {methodes.map(([m, n]) => (
              <option key={m} value={m}>
                {methodeFr(m)} ({formatNumber(n, 0)})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Chercher une planète ou une étoile
          <input
            type="search"
            value={recherche}
            onChange={(e) => {
              setRecherche(e.target.value)
              setPage(0)
            }}
            placeholder="ex. TRAPPIST-1, Kepler-22…"
            className="w-64 rounded-md border border-border bg-background px-2 py-1.5"
          />
        </label>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {formatNumber(filtrees.length, 0)} planète{filtrees.length > 1 ? "s" : ""} retenue{filtrees.length > 1 ? "s" : ""}
        </p>
      </div>

      <section aria-labelledby="g-annees">
        <h2 id="g-annees" className="mb-1 text-2xl font-semibold">
          Découvertes par année
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Nombre de planètes confirmées selon l&apos;année de leur découverte et la méthode utilisée.
        </p>
        <div
          className="h-80 w-full"
          role="img"
          aria-label="Histogramme des découvertes d'exoplanètes par année, empilé par méthode. Le catalogue ci-dessous liste chaque planète avec son année de découverte."
        >
          <div aria-hidden className="h-full w-full">
            <ResponsiveContainer>
              <BarChart data={parAnnee} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="#2a3042" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="annee" {...AXE} tickLine={false} minTickGap={16} />
                <YAxis {...AXE} tickLine={false} axisLine={false} width={44} />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  cursor={{ fill: "rgba(255,255,255,0.06)" }}
                  formatter={(v: number, name: string) => [formatNumber(v, 0), name === "Autres" ? "Autres méthodes" : methodeFr(name)]}
                />
                <Legend
                  formatter={(name: string) => (
                    <span style={{ color: "#c9cdd6" }}>{name === "Autres" ? "Autres méthodes" : methodeFr(name)}</span>
                  )}
                  wrapperStyle={{ fontSize: 12 }}
                />
                {[...METHODES_PRINCIPALES, "Autres"].map((m) => (
                  <Bar key={m} dataKey={m} stackId="a" fill={COULEURS[m]} stroke="#000005" strokeWidth={1} isAnimationActive={false} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section aria-labelledby="g-nuage">
        <h2 id="g-nuage" className="mb-1 text-2xl font-semibold">
          Taille et durée de l&apos;année
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Chaque point est une planète : sa période orbitale (durée de son « année ») et son rayon comparé à celui de la Terre. Échelles
          logarithmiques. {formatNumber(nbNuage, 0)} planètes ont ces deux valeurs. Le point blanc est la Terre.
        </p>
        <div
          className="h-96 w-full"
          role="img"
          aria-label="Nuage de points : rayon des exoplanètes en fonction de leur période orbitale, en échelles logarithmiques."
        >
          <div aria-hidden className="h-full w-full">
            <ResponsiveContainer>
              <ScatterChart margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
                <CartesianGrid stroke="#2a3042" strokeDasharray="2 4" />
                <XAxis
                  type="number"
                  dataKey="x"
                  scale="log"
                  domain={[0.1, 1e6]}
                  allowDataOverflow
                  ticks={[0.1, 1, 10, 100, 1000, 10000, 100000, 1000000]}
                  tickFormatter={(v: number) => formatNumber(v, 0)}
                  {...AXE}
                  label={{ value: "Période orbitale (jours)", position: "insideBottom", offset: -16, fill: "#8a8f9c", fontSize: 12 }}
                />
                <YAxis
                  type="number"
                  dataKey="y"
                  scale="log"
                  domain={[0.2, 40]}
                  allowDataOverflow
                  ticks={[0.3, 1, 3, 10, 30]}
                  tickFormatter={(v: number) => formatNumber(v, 1)}
                  {...AXE}
                  width={52}
                  label={{ value: "Rayon (Terre = 1)", angle: -90, position: "insideLeft", fill: "#8a8f9c", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  content={({ payload }) => {
                    const pt = payload?.[0]?.payload as { x: number; y: number; nom: string } | undefined
                    if (!pt) return null
                    return (
                      <div style={TOOLTIP_STYLE} className="px-3 py-2 text-xs">
                        <p className="font-semibold">{pt.nom}</p>
                        <p>Période : {formatNumber(pt.x, 2)} j</p>
                        <p>Rayon : {formatNumber(pt.y, 2)} × Terre</p>
                      </div>
                    )
                  }}
                />
                <Legend
                  verticalAlign="top"
                  formatter={(name: string) => <span style={{ color: "#c9cdd6" }}>{name}</span>}
                  wrapperStyle={{ fontSize: 12 }}
                />
                <Scatter
                  name="Transit"
                  data={nuage.Transit}
                  fill={COULEURS.Transit}
                  fillOpacity={0.55}
                  shape="circle"
                  isAnimationActive={false}
                />
                <Scatter
                  name="Vitesses radiales"
                  data={nuage["Radial Velocity"]}
                  fill={COULEURS["Radial Velocity"]}
                  fillOpacity={0.75}
                  isAnimationActive={false}
                />
                <Scatter name="Autres méthodes" data={nuage.Autres} fill={COULEURS.Autres} fillOpacity={0.75} isAnimationActive={false} />
                <ReferenceDot
                  x={365.2}
                  y={1}
                  r={6}
                  fill="#ffffff"
                  stroke="#000005"
                  strokeWidth={2}
                  label={{ value: "Terre", position: "right", fill: "#e6e8ef", fontSize: 12 }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section aria-labelledby="t-planetes">
        <h2 id="t-planetes" className="mb-3 text-2xl font-semibold">
          Le catalogue
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <caption className="sr-only">Exoplanètes confirmées, triables par colonne</caption>
            <thead className="bg-card text-left text-muted-foreground">
              <tr>
                {enTete("nom", "Planète")}
                <th scope="col" className="p-2">
                  Méthode
                </th>
                {enTete("annee", "Année", true)}
                {enTete("periode", "Période (j)", true)}
                {enTete("rayon", "Rayon (Terre = 1)", true)}
                {enTete("distance", "Distance (al)", true)}
              </tr>
            </thead>
            <tbody>
              {visibles.map((p: ExoplanetRow) => (
                <tr key={p[0]} className="border-t border-border">
                  <th scope="row" className="p-2 text-left font-medium">
                    {p[0]}
                  </th>
                  <td className="p-2">{methodeFr(p[2])}</td>
                  <td className="p-2 text-right font-mono">{p[3]}</td>
                  <td className="p-2 text-right font-mono">{p[4] === null ? "n. d." : formatNumber(p[4], 2)}</td>
                  <td className="p-2 text-right font-mono">{p[5] === null ? "n. d." : formatNumber(p[5], 2)}</td>
                  <td className="p-2 text-right font-mono">{p[7] === null ? "n. d." : formatNumber(pcToLy(p[7]), 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <nav className="mt-3 flex items-center gap-3 text-sm" aria-label="Pages du catalogue">
          <button
            type="button"
            disabled={p0 === 0}
            onClick={() => setPage(p0 - 1)}
            className="rounded-md border border-border px-3 py-1 disabled:opacity-40"
          >
            Précédente
          </button>
          <span>
            Page {p0 + 1} / {pages}
          </span>
          <button
            type="button"
            disabled={p0 >= pages - 1}
            onClick={() => setPage(p0 + 1)}
            className="rounded-md border border-border px-3 py-1 disabled:opacity-40"
          >
            Suivante
          </button>
        </nav>
        <p className="mt-2 text-xs text-muted-foreground">« n. d. » : donnée non disponible dans le catalogue.</p>
      </section>
    </div>
  )
}
