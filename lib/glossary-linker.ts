/**
 * Plugin rehype : transforme la première occurrence de chaque terme du glossaire en lien vers /glossaire#id.
 * Ignore les titres, les liens existants et le code. Correspondance insensible à la casse, sur mots entiers.
 */

interface HNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HNode[]
}

export interface LinkTerm {
  id: string
  formes: string[]
}

const SKIP = new Set(["a", "h1", "h2", "h3", "h4", "h5", "h6", "code", "pre"])
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
// Limites de mot compatibles avec les lettres accentuées.
const L = "A-Za-zÀ-ÖØ-öø-ÿœŒ"

export function buildMatcher(terms: LinkTerm[]) {
  const forms = terms
    .flatMap((t) => t.formes.map((f) => ({ id: t.id, f: f.trim() })))
    .filter((x) => x.f.length >= 3)
    .sort((a, b) => b.f.length - a.f.length) // la forme la plus longue d'abord (« galaxie spirale » avant « galaxie »)
  const byForm = new Map(forms.map((x) => [x.f.toLowerCase(), x.id]))
  const re = new RegExp(`(?<![${L}-])(${forms.map((x) => escape(x.f)).join("|")})(?![${L}-])`, "gi")
  return { re, byForm }
}

export function linkText(text: string, matcher: ReturnType<typeof buildMatcher>, used: Set<string>): HNode[] {
  const out: HNode[] = []
  let last = 0
  for (const m of text.matchAll(matcher.re)) {
    const id = matcher.byForm.get(m[0].toLowerCase())
    if (!id || used.has(id)) continue
    used.add(id)
    if (m.index! > last) out.push({ type: "text", value: text.slice(last, m.index) })
    out.push({
      type: "element",
      tagName: "a",
      properties: { href: `/glossaire#${id}`, className: ["lien-glossaire"], title: "Voir la définition dans le glossaire" },
      children: [{ type: "text", value: m[0] }],
    })
    last = m.index! + m[0].length
  }
  if (out.length === 0) return [{ type: "text", value: text }]
  if (last < text.length) out.push({ type: "text", value: text.slice(last) })
  return out
}

export function rehypeGlossary(terms: LinkTerm[]) {
  return () => (tree: HNode) => {
    if (terms.length === 0) return
    const matcher = buildMatcher(terms)
    const used = new Set<string>()
    const walk = (node: HNode) => {
      if (!node.children) return
      const next: HNode[] = []
      for (const child of node.children) {
        if (child.type === "text" && child.value) next.push(...linkText(child.value, matcher, used))
        else {
          if (child.type === "element" && !SKIP.has(child.tagName ?? "")) walk(child)
          next.push(child)
        }
      }
      node.children = next
    }
    walk(tree)
  }
}
