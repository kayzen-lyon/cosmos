/** Données structurées schema.org. Les « < » sont échappés pour qu'aucun texte ne puisse fermer la balise script. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
}
