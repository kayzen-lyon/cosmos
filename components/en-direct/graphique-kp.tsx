import { heureParis, type MesureKp } from "@/lib/aurores"
import { formatNumber } from "@/lib/units"

const L = 720
const H = 180
const M = { haut: 12, bas: 26, gauche: 26, droite: 8 }

const jourFr = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric" })
const heureFr = (d: Date) =>
  d.toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })

/** Indice Kp par tranches de 3 heures : barres pleines pour les mesures, pâles pour la prévision. */
export function GraphiqueKp({ serie, maintenant }: { serie: MesureKp[]; maintenant: Date }) {
  if (serie.length === 0) return null
  const lp = L - M.gauche - M.droite
  const hp = H - M.haut - M.bas
  const pas = lp / serie.length
  const yv = (kp: number) => M.haut + hp - (kp / 9) * hp
  const iMaintenant = serie.findIndex((m) => m.date.getTime() + 3 * 3600_000 > maintenant.getTime())
  // Première tranche de chaque jour à Paris (les tranches commencent toutes les 3 heures en temps universel).
  const minuit = serie.flatMap((m, i) => (heureParis(m.date) < 3 ? [i] : []))

  return (
    <figure>
      <svg viewBox={`0 0 ${L} ${H}`} className="block h-auto w-full" role="img" aria-labelledby="kp-titre">
        <title id="kp-titre">Indice Kp des trois derniers jours et prévision des trois prochains</title>
        {[0, 3, 5, 7, 9].map((v) => (
          <g key={v}>
            <line
              x1={M.gauche}
              x2={L - M.droite}
              y1={yv(v)}
              y2={yv(v)}
              stroke="hsl(var(--foreground))"
              strokeOpacity={v === 5 ? 0.35 : 0.08}
              strokeDasharray={v === 5 ? "4 4" : undefined}
            />
            <text x={M.gauche - 8} y={yv(v) + 4} textAnchor="end" fontSize="11" fill="hsl(var(--muted-foreground))" className="font-mono">
              {v}
            </text>
          </g>
        ))}
        <text x={L - M.droite} y={yv(5) - 5} textAnchor="end" fontSize="11" fill="hsl(var(--muted-foreground))">
          tempête (G1)
        </text>
        {serie.map((m, i) => {
          const h = Math.max(1.5, (m.kp / 9) * hp)
          return (
            <g key={m.date.toISOString()}>
              <rect
                x={M.gauche + i * pas + 1}
                y={yv(m.kp)}
                width={Math.max(1, pas - 2)}
                height={h}
                rx="2"
                fill="hsl(var(--accent))"
                fillOpacity={m.prevu ? 0.35 : 0.9}
              />
              {/* Zone de survol plus large que la barre, avec l'infobulle native. */}
              <rect x={M.gauche + i * pas} y={M.haut} width={pas} height={hp} fill="transparent">
                <title>{`${heureFr(m.date)} : Kp ${formatNumber(m.kp, 2)} (${m.prevu ? "prévu" : "mesuré"})`}</title>
              </rect>
            </g>
          )
        })}
        {iMaintenant > 0 && (
          <g>
            <line
              x1={M.gauche + iMaintenant * pas}
              x2={M.gauche + iMaintenant * pas}
              y1={M.haut - 4}
              y2={M.haut + hp}
              stroke="hsl(var(--foreground))"
              strokeOpacity="0.6"
            />
            <text x={M.gauche + iMaintenant * pas + 4} y={M.haut + 6} fontSize="11" fill="hsl(var(--foreground))">
              maintenant
            </text>
          </g>
        )}
        {minuit.map((i) => (
          <text key={i} x={M.gauche + i * pas + 2} y={H - 8} fontSize="11" fill="hsl(var(--muted-foreground))">
            {jourFr(serie[i].date)}
          </text>
        ))}
      </svg>
      <figcaption className="legende">
        Barres pleines : valeurs mesurées. Barres pâles : prévision de la NOAA. Survole une barre pour lire sa valeur. Heures de Paris.
      </figcaption>
      <table className="sr-only">
        <caption>Valeurs de l&apos;indice Kp</caption>
        <thead>
          <tr>
            <th scope="col">Tranche de 3 heures</th>
            <th scope="col">Kp</th>
            <th scope="col">Nature</th>
          </tr>
        </thead>
        <tbody>
          {serie.map((m) => (
            <tr key={m.date.toISOString()}>
              <td>{heureFr(m.date)}</td>
              <td>{formatNumber(m.kp, 2)}</td>
              <td>{m.prevu ? "prévu" : "mesuré"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
