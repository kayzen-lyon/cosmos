import { FlatCompat } from "@eslint/eslintrc"

const compat = new FlatCompat({ baseDirectory: import.meta.dirname })

const config = [
  { ignores: [".next/**", "node_modules/**", "public/**", "components/ui/**", "next-env.d.ts", "playwright-report/**", "test-results/**", ".open-next/**", ".wrangler/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
]

export default config
