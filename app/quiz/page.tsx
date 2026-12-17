import type { Metadata } from "next"
import Quiz, { type QuizNiveau } from "@/components/quiz/quiz"
import { PageHeader, PageShell } from "@/components/site/page-shell"
import { PageSources } from "@/components/site/page-sources"
import { QUIZ } from "@/lib/quiz"
import { getSource } from "@/lib/sources"

export const metadata: Metadata = {
  title: "Quiz",
  description: "Trois niveaux de questions sur le Système solaire, les étoiles et les galaxies, avec des réponses expliquées et sourcées.",
}

export default function QuizPage() {
  const niveaux: QuizNiveau[] = QUIZ.niveaux.map((n) => ({
    ...n,
    questions: n.questions.map((q) => ({
      ...q,
      sources: q.sources.map((id) => {
        const s = getSource(id)
        return { id, titre: s.titre, url: s.url }
      }),
    })),
  }))
  const ids = [...new Set(QUIZ.niveaux.flatMap((n) => n.questions.flatMap((q) => q.sources)))]

  return (
    <PageShell>
      <PageHeader surtitre="Outil" titre="Quiz">
        Choisis un niveau. Après chaque réponse, une explication te dit pourquoi, avec la source.
      </PageHeader>
      <Quiz niveaux={niveaux} />
      <PageSources ids={ids} />
    </PageShell>
  )
}
