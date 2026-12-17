"use client"

import { useEffect, useRef, useState } from "react"

export interface QuizSource {
  id: string
  titre: string
  url: string
}
export interface QuizQuestion {
  id: string
  question: string
  choix: string[]
  bonneReponse: number
  explication: string
  sources: QuizSource[]
}
export interface QuizNiveau {
  id: string
  titre: string
  description: string
  questions: QuizQuestion[]
}

const cle = (niveau: string) => `cosmos-quiz-${niveau}`

function lireRecord(niveau: string): number | null {
  try {
    const v = localStorage.getItem(cle(niveau))
    return v === null ? null : Number(v)
  } catch {
    return null
  }
}

export default function Quiz({ niveaux }: { niveaux: QuizNiveau[] }) {
  const [niveau, setNiveau] = useState<QuizNiveau | null>(null)
  const [index, setIndex] = useState(0)
  const [reponse, setReponse] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [records, setRecords] = useState<Record<string, number | null>>({})
  const titreRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => setRecords(Object.fromEntries(niveaux.map((n) => [n.id, lireRecord(n.id)]))), [niveaux])
  useEffect(() => titreRef.current?.focus(), [niveau, index])

  const fini = niveau !== null && index >= niveau.questions.length

  useEffect(() => {
    if (!fini || !niveau) return
    const ancien = lireRecord(niveau.id)
    if (ancien === null || score > ancien) {
      try {
        localStorage.setItem(cle(niveau.id), String(score))
      } catch {
        /* stockage indisponible : le record n'est simplement pas gardé */
      }
      setRecords((r) => ({ ...r, [niveau.id]: score }))
    }
  }, [fini, niveau, score])

  const demarrer = (n: QuizNiveau) => {
    setNiveau(n)
    setIndex(0)
    setReponse(null)
    setScore(0)
  }

  if (!niveau) {
    return (
      <ul className="grid gap-4 sm:grid-cols-3">
        {niveaux.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              onClick={() => demarrer(n)}
              className="h-full w-full rounded-xl border border-border bg-card/60 p-5 text-left transition hover:border-primary"
            >
              <span className="block text-xl font-semibold">{n.titre}</span>
              <span className="mt-2 block text-sm text-muted-foreground">{n.description}</span>
              <span className="mt-3 block text-xs text-muted-foreground">
                {n.questions.length} questions
                {records[n.id] != null && ` · ton record : ${records[n.id]}/${n.questions.length}`}
              </span>
            </button>
          </li>
        ))}
      </ul>
    )
  }

  if (fini) {
    return (
      <div className="rounded-xl border border-border bg-card/60 p-6">
        <h2 ref={titreRef} tabIndex={-1} className="text-2xl font-semibold outline-none">
          Score : {score} / {niveau.questions.length}
        </h2>
        <p className="mt-2 text-muted-foreground">
          Niveau {niveau.titre}. Ton record est gardé sur cet appareil uniquement (stockage local du navigateur).
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => demarrer(niveau)}
            className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground"
          >
            Recommencer
          </button>
          <button type="button" onClick={() => setNiveau(null)} className="rounded-md border border-border px-4 py-2">
            Choisir un autre niveau
          </button>
        </div>
      </div>
    )
  }

  const q = niveau.questions[index]
  const repondu = reponse !== null

  return (
    <div className="rounded-xl border border-border bg-card/60 p-6">
      <p className="text-sm text-muted-foreground">
        {niveau.titre} · question {index + 1} sur {niveau.questions.length} · score {score}
      </p>
      <h2 ref={titreRef} tabIndex={-1} className="mt-2 text-xl font-semibold outline-none">
        {q.question}
      </h2>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {q.choix.map((c, i) => {
          const bonne = i === q.bonneReponse
          const etat = !repondu
            ? ""
            : bonne
              ? "border-emerald-400 bg-emerald-400/10"
              : i === reponse
                ? "border-rose-400 bg-rose-400/10"
                : "opacity-60"
          return (
            <li key={c}>
              <button
                type="button"
                disabled={repondu}
                onClick={() => {
                  setReponse(i)
                  if (bonne) setScore((s) => s + 1)
                }}
                className={`w-full rounded-lg border border-border px-4 py-3 text-left transition enabled:hover:border-primary ${etat}`}
              >
                {c}
                {repondu && bonne && <span className="ml-2 text-sm">✓ bonne réponse</span>}
                {repondu && !bonne && i === reponse && <span className="ml-2 text-sm">✗ ta réponse</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <div aria-live="polite">
        {repondu && (
          <div className="mt-5 space-y-2 rounded-lg border border-border bg-background/60 p-4">
            <p className="font-semibold">{reponse === q.bonneReponse ? "Bravo !" : "Pas tout à fait."}</p>
            <p className="text-muted-foreground">{q.explication}</p>
            <p className="text-xs text-muted-foreground">
              Source :{" "}
              {q.sources.map((s, i) => (
                <span key={s.id}>
                  {i > 0 && ", "}
                  <a href={s.url} className="underline underline-offset-2" rel="noopener noreferrer" target="_blank">
                    {s.titre}
                  </a>
                </span>
              ))}
            </p>
          </div>
        )}
      </div>
      {repondu && (
        <button
          type="button"
          onClick={() => {
            setIndex((i) => i + 1)
            setReponse(null)
          }}
          className="mt-5 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground"
        >
          {index + 1 < niveau.questions.length ? "Question suivante" : "Voir mon score"}
        </button>
      )}
    </div>
  )
}
