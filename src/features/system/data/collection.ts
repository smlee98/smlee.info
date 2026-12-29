import { getComponentDocs } from "@/features/doc/data/documents"
import { detailPath } from "@/features/system/navigation/detail-path"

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
      href: detailPath("components", slug),
    }))
  )
  return { entries, items }
}
