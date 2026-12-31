import { documentName } from "@/lib/component-name"

import catalog from "./catalog.json"
import { components } from "./collections"

type Entry = { slug: string; title: string }
const frames: Record<string, string> = {
  "number-roll": "group",
  "copy-button": "group",
  "dot-grid-spotlight": "scene",
  "github-contributions": "scene",
}
export function extra({ slug, title }: Entry) {
  return {
    kind: "playground" as const,
    slug,
    title,
    name: documentName(title),
    frame: frames[slug] ?? "single",
  }
}

// Only the portfolio's featured section consumes this inventory.
export function homeComponents(entries: Entry[]) {
  const pool = [
    ...catalog.map((item) => ({ ...item, kind: "system" as const })),
    ...entries.map(extra),
  ]
  return components.flatMap(({ slug, name }) => {
    const item = pool.find((row) => row.slug === slug)
    return item ? [{ ...item, name }] : []
  })
}
