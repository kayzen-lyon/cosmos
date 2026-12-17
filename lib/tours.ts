import { z } from "zod"

export const TourStepSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cible: z.enum(["soleil", "mercure", "venus", "terre", "mars", "jupiter", "saturne", "uranus", "neptune"]),
  zoom: z.enum(["proche", "moyen", "large"]),
  legende: z.string().min(1),
})
export const TourSchema = z.object({
  id: z.string(),
  titre: z.string(),
  description: z.string(),
  etapes: z.array(TourStepSchema).min(2),
})
export type Tour = z.infer<typeof TourSchema>
export type TourStep = z.infer<typeof TourStepSchema>
export const ToursSchema = z.array(TourSchema)

/** Distance de la caméra à la cible (unités de scène, échelle pédagogique). */
export const ZOOM_DISTANCE: Record<TourStep["zoom"], number> = { proche: 4, moyen: 14, large: 70 }
