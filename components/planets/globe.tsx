/**
 * Globe dessiné en CSS à partir de la texture équirectangulaire de la planète : la texture glisse
 * horizontalement pour simuler la rotation (figée si le mouvement est réduit). Purement décoratif.
 */
export function Globe({ slug, className = "", duree = 60, taille }: { slug: string; className?: string; duree?: number; taille?: number }) {
  return (
    <span
      aria-hidden
      className={`globe ${className}`}
      style={{
        backgroundImage: `url(/textures/${slug}-1k.webp)`,
        ["--duree-rotation" as string]: `${duree}s`,
        ...(taille ? { width: taille, height: taille } : {}),
      }}
    />
  )
}
