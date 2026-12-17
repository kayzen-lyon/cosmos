"use client"

import { useState } from "react"
import { RotateCcw, Settings, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { GALAXY_PRESETS, type GalaxyParams, type GalaxyShape } from "@/lib/galaxy-model"

export type Quality = "high" | "medium" | "low"
const QUALITY_LABEL: Record<Quality, string> = { low: "Basse", medium: "Moyenne", high: "Haute" }

interface Props {
  params: GalaxyParams
  onChange: (p: GalaxyParams) => void
  quality: Quality
  qualityAuto: boolean
  onQualityChange: (q: Quality | "auto") => void
  showPresets?: boolean
}

type NumKey = "count" | "size" | "radius" | "branches" | "spin" | "randomness" | "randomnessPower"
const SLIDERS: { key: NumKey; label: string; min: number; max: number; step: number; fmt: (v: number) => string }[] = [
  { key: "count", label: "Nombre de points", min: 10_000, max: 200_000, step: 10_000, fmt: (v) => v.toLocaleString("fr-FR") },
  { key: "size", label: "Taille des points", min: 0.001, max: 0.05, step: 0.001, fmt: (v) => v.toFixed(3) },
  { key: "radius", label: "Rayon du modèle", min: 1, max: 20, step: 0.1, fmt: (v) => v.toFixed(1) },
  { key: "branches", label: "Nombre de bras", min: 2, max: 8, step: 1, fmt: String },
  { key: "spin", label: "Enroulement des bras", min: -5, max: 5, step: 0.1, fmt: (v) => v.toFixed(1) },
  { key: "randomness", label: "Dispersion", min: 0, max: 2, step: 0.01, fmt: (v) => v.toFixed(2) },
  { key: "randomnessPower", label: "Concentration", min: 1, max: 10, step: 0.1, fmt: (v) => v.toFixed(1) },
]

export function GalaxyControls({ params, onChange, quality, qualityAuto, onQualityChange, showPresets = false }: Props) {
  const [open, setOpen] = useState(false)
  const preset = GALAXY_PRESETS[params.shape]

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} variant="secondary" className="gap-2" aria-expanded={false}>
        <Settings className="h-4 w-4" aria-hidden />
        Réglages du modèle
      </Button>
    )
  }

  return (
    <div
      role="region"
      aria-label="Réglages du modèle de galaxie"
      className="max-h-[70vh] w-[min(92vw,20rem)] space-y-4 overflow-y-auto rounded-xl border border-border bg-background/90 p-4 backdrop-blur"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Réglages du modèle</p>
        <div className="flex gap-1">
          <Button onClick={() => onChange(preset.params)} size="icon" variant="ghost" aria-label="Revenir aux réglages par défaut">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button onClick={() => setOpen(false)} size="icon" variant="ghost" aria-label="Fermer les réglages">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {showPresets && (
        <fieldset className="space-y-2">
          <legend className="text-xs text-muted-foreground">Type de galaxie</legend>
          <div className="grid grid-cols-2 gap-1">
            {(Object.keys(GALAXY_PRESETS) as GalaxyShape[]).map((k) => (
              <Button key={k} size="sm" variant={params.shape === k ? "default" : "outline"} onClick={() => onChange(GALAXY_PRESETS[k].params)}>
                {GALAXY_PRESETS[k].label}
              </Button>
            ))}
          </div>
        </fieldset>
      )}

      {SLIDERS.filter((s) => params.shape.startsWith("spirale") || !["branches", "spin"].includes(s.key)).map((s) => (
        <div key={s.key} className="space-y-2">
          <Label id={`lbl-${s.key}`} className="text-xs">
            {s.label} : {s.fmt(params[s.key])}
          </Label>
          <Slider
            aria-labelledby={`lbl-${s.key}`}
            value={[params[s.key]]}
            onValueChange={([v]) => onChange({ ...params, [s.key]: v })}
            min={s.min}
            max={s.max}
            step={s.step}
          />
        </div>
      ))}

      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-xs">
          <span>Couleur du centre</span>
          <input type="color" value={params.insideColor} onChange={(e) => onChange({ ...params, insideColor: e.target.value })} className="h-8 w-full rounded bg-transparent" />
        </label>
        <label className="space-y-1 text-xs">
          <span>Couleur du bord</span>
          <input type="color" value={params.outsideColor} onChange={(e) => onChange({ ...params, outsideColor: e.target.value })} className="h-8 w-full rounded bg-transparent" />
        </label>
      </div>

      <fieldset className="space-y-2 border-t border-border pt-3">
        <legend className="text-xs text-muted-foreground">
          Qualité d&apos;affichage : {qualityAuto ? `automatique (${QUALITY_LABEL[quality].toLowerCase()})` : QUALITY_LABEL[quality]}
        </legend>
        <div className="grid grid-cols-4 gap-1">
          <Button size="sm" variant={qualityAuto ? "default" : "outline"} onClick={() => onQualityChange("auto")} className="text-xs">
            Auto
          </Button>
          {(["low", "medium", "high"] as const).map((q) => (
            <Button key={q} size="sm" variant={!qualityAuto && quality === q ? "default" : "outline"} onClick={() => onQualityChange(q)} className="text-xs">
              {QUALITY_LABEL[q]}
            </Button>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
