/** Rejoué à chaque changement de page : léger fondu d'entrée (désactivé si le mouvement est réduit). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="entree-page">{children}</div>
}
