import { describe, expect, it } from "vitest"
import { buildMatcher, linkText, rehypeGlossary } from "./glossary-linker"

const terms = [
  { id: "galaxie", formes: ["galaxie", "galaxies"] },
  { id: "galaxie-spirale", formes: ["galaxie spirale", "galaxies spirales"] },
  { id: "annee-lumiere", formes: ["année-lumière", "années-lumière"] },
]

describe("liens automatiques vers le glossaire", () => {
  const m = buildMatcher(terms)
  it("lie la forme la plus longue", () => {
    const out = linkText("Une galaxie spirale tourne.", m, new Set())
    expect(out[1].properties?.href).toBe("/glossaire#galaxie-spirale")
  })
  it("ne lie qu'une fois chaque terme", () => {
    const used = new Set<string>()
    linkText("Une galaxie.", m, used)
    expect(linkText("Une autre galaxie.", m, used)).toHaveLength(1)
  })
  it("respecte les mots entiers et les accents", () => {
    expect(linkText("intergalaxiens", m, new Set())).toHaveLength(1)
    const out = linkText("à 4,2 années-lumière", m, new Set())
    expect(out[1].children?.[0].value).toBe("années-lumière")
  })
  it("ignore les titres", () => {
    const tree = {
      type: "root",
      children: [
        { type: "element", tagName: "h2", children: [{ type: "text", value: "Les galaxies" }] },
        { type: "element", tagName: "p", children: [{ type: "text", value: "Les galaxies sont immenses." }] },
      ],
    }
    rehypeGlossary(terms)()(tree)
    expect(tree.children[0].children).toHaveLength(1)
    expect(tree.children[1].children).toHaveLength(3)
  })
})
