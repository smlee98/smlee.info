import type { Route } from "next"

import { getComponentDocs } from "@/features/doc/data/documents"

import { detailPath } from "./detail-path"
import { groupComponents } from "./groups"

// Keep document routes and showcase previews in a single server-side inventory.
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
      href:
        kind === "playground"
          ? (`/components/${slug}` as Route)
          : detailPath("components", slug),
    }))
  )
  return { entries, items }
}
