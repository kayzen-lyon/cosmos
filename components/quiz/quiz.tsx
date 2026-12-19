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
  const suivanteRef = useRef<HTMLButtonElement>(null)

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

  const repondre = (i: number) => {
    if (!niveau || reponse !== null) return
    setReponse(i)
    if (i === niveau.questions[index].bonneReponse) setScore((s) => s + 1)
  }

  // Clavier : touches 1 à 4 ou A à D pour répondre (hors champ de saisie).
  useEffect(() => {
    if (!niveau || fini || reponse !== null) return
    const n = niveau.questions[index].choix.length
    const surTouche = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input, textarea, select")) return
      const k = e.key.toLowerCase()
      const i = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-z]$/.test(k) ? k.charCodeAt(0) - 97 : -1
      if (i >= 0 && i < n) {
        e.preventDefault()
        repondre(i)
      }
    }
    window.addEventListener("keydown", surTouche)
    return () => window.removeEventListener("keydown", surTouche)
  })

  // Après une réponse, le focus passe sur « Question suivante » : Entrée suffit pour continuer.
  useEffect(() => {
    if (reponse !== null) suivanteRef.current?.focus({ preventScroll: true })
  }, [reponse])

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
              className="h-full w-full panel-lien p-6 text-left"
            >
              <span className="block font-display font-bold tracking-tight text-3xl">{n.titre}</span>
              <span className="mt-2 block text-sm text-muted-foreground">{n.description}</span>
              <span className="mt-4 block border-t border-hairline pt-3 font-mono text-xs text-muted-foreground">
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
      <div className="panel p-6 sm:p-10">
        <p className="eyebrow">Niveau {niveau.titre} terminé</p>
        <h2 ref={titreRef} tabIndex={-1} className="mt-4 text-h2 outline-none">
          Score : {score} / {niveau.questions.length}
        </h2>
        <div className="mt-5 h-1 max-w-md overflow-hidden rounded-full bg-foreground/10" aria-hidden>
          <div className="h-full rounded-full bg-accent" style={{ width: `${(score / niveau.questions.length) * 100}%` }} />
        </div>
        <p className="mt-6 font-display text-xl font-bold">{appreciation(score / niveau.questions.length)}</p>
        <p className="mt-2 text-muted-foreground">
          Niveau {niveau.titre}. Ton record est gardé sur cet appareil uniquement (stockage local du navigateur).
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => demarrer(niveau)}
            className="btn-action"
          >
            Recommencer
          </button>
          <button type="button" onClick={() => setNiveau(null)} className="btn-quiet">
            Choisir un autre niveau
          </button>
        </div>
      </div>
    )
  }

  const q = niveau.questions[index]
  const repondu = reponse !== null

  return (
    <div className="panel p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
        <p>
          {niveau.titre} · question {index + 1} sur {niveau.questions.length}
        </p>
        <p>score {score}</p>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-700 ease-sortie"
          style={{ width: `${((index + (repondu ? 1 : 0)) / niveau.questions.length) * 100}%` }}
        />
      </div>
      <h2 ref={titreRef} tabIndex={-1} className="mt-8 text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] outline-none">
        {q.question}
      </h2>
      <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
        {q.choix.map((c, i) => {
          const bonne = i === q.bonneReponse
          const etat = !repondu
            ? ""
            : bonne
              ? "border-chart-4 bg-chart-4/10"
              : i === reponse
                ? "border-destructive bg-destructive/10"
                : "opacity-55"
          return (
            <li key={c}>
              <button
                type="button"
                disabled={repondu}
                onClick={() => repondre(i)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl border border-foreground/15 px-4 py-3 text-left transition-[border-color,background-color,opacity] duration-300 enabled:hover:border-foreground/40 enabled:hover:bg-foreground/5 ${etat}`}
              >
                <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-foreground/20 font-mono text-xs">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{c}</span>
                {repondu && bonne && <span className="ml-2 text-sm">✓ bonne réponse</span>}
                {repondu && !bonne && i === reponse && <span className="ml-2 text-sm">✗ ta réponse</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <div aria-live="polite">
        {repondu && (
          <div className="encadre mt-6 space-y-2">
            <p className="font-display text-base font-semibold">{reponse === q.bonneReponse ? "Bravo !" : "Pas tout à fait."}</p>
            <p className="text-muted-foreground">{q.explication}</p>
            <p className="text-xs text-muted-foreground">
              Source :{" "}
              {q.sources.map((s, i) => (
                <span key={s.id}>
                  {i > 0 && ", "}
                  <a href={s.url} className="lien" rel="noopener noreferrer" target="_blank">
                    {s.titre}
                  </a>
                </span>
              ))}
            </p>
          </div>
        )}
      </div>
      {!repondu && (
        <p className="mt-5 hidden text-xs text-muted-foreground sm:block">
          Astuce : réponds au clavier avec les touches <kbd className="font-mono">A</kbd> à{" "}
          <kbd className="font-mono">{String.fromCharCode(64 + q.choix.length)}</kbd>.
        </p>
      )}
      {repondu && (
        <button
          ref={suivanteRef}
          type="button"
          onClick={() => {
            setIndex((i) => i + 1)
            setReponse(null)
          }}
          className="btn-action group mt-6"
        >
          {index + 1 < niveau.questions.length ? "Question suivante" : "Voir mon score"}
          <span aria-hidden className="fleche inline-block">
            →
          </span>
        </button>
      )}
    </div>
  )
}

/** Message de fin selon la part de bonnes réponses. */
function appreciation(part: number) {
  if (part === 1) return "Sans faute, bravo !"
  if (part >= 0.8) return "Excellent, tu connais bien le sujet."
  if (part >= 0.5) return "Bien joué, encore un effort pour le sans-faute."
  return "Continue d'explorer : les explications sont là pour ça."
}
