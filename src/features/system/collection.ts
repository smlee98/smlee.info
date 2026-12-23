import type { Route } from "next"

import { getComponentDocs } from "@/features/doc/data/documents"

import { groupComponents } from "./groups"

// Keep document routes and query-based previews in a single server-side inventory.
export function getComponentCollection() {
  const entries = getComponentDocs().map(({ slug, metadata }) => ({
    slug,
    title: metadata.title,
    isNew: metadata.new,
  }))
  const items = groupComponents(entries, "", "").flatMap((section) =>
    section.items.map(({ kind, slug, title, name, frame }) => ({
      kind,
      slug,
      title,
      name,
      frame,
      href: (kind === "playground"
        ? `/components/${slug}`
        : `/components?component=${slug}`) as Route,
    }))
  )
  return { entries, items }
}
