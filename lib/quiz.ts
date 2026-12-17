import { readFileSync } from "node:fs"
import path from "node:path"
import { z } from "zod"

export const QuestionSchema = z
  .object({
    id: z.string().min(1),
    question: z.string().min(1),
    choix: z.array(z.string().min(1)).min(2),
    bonneReponse: z.number().int().min(0),
    explication: z.string().min(1),
    sources: z.array(z.string()).min(1),
  })
  .refine((q) => q.bonneReponse < q.choix.length, "bonneReponse hors des choix")
export const NiveauSchema = z.object({
  id: z.string().min(1),
  titre: z.string().min(1),
  description: z.string().min(1),
  questions: z.array(QuestionSchema).min(1),
})
export const QuizSchema = z.object({ niveaux: z.array(NiveauSchema).min(1) })
export type Niveau = z.infer<typeof NiveauSchema>

export const QUIZ = QuizSchema.parse(JSON.parse(readFileSync(path.join(process.cwd(), "data", "quiz.json"), "utf8")))
