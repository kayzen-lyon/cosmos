"use client"

import { useEffect, useState } from "react"
import type { ZodType } from "zod"

const cache = new Map<string, Promise<unknown>>()

/** Charge un fichier JSON de public/data une seule fois, le valide avec zod et le met en cache. */
export function loadData<T>(url: string, schema: ZodType<T>): Promise<T> {
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`${url} : ${r.status}`)
          return r.json()
        })
        .then((json) => schema.parse(json)),
    )
  }
  return cache.get(url) as Promise<T>
}

export function useData<T>(url: string, schema: ZodType<T>): { data: T | null; error: string | null } {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null })
  useEffect(() => {
    let alive = true
    loadData(url, schema).then(
      (data) => alive && setState({ data, error: null }),
      (e: Error) => alive && setState({ data: null, error: e.message }),
    )
    return () => {
      alive = false
    }
  }, [url, schema])
  return state
}
