import { getComponentDocs } from "@/features/doc/data/documents"
import { detailPath } from "@/features/system/navigation/detail-path"

import { homeComponents } from "./groups"

export function getComponentCollection() {
  const entries = getComponentDocs().map(({ slug, metadata }) => ({
    slug,
    title: metadata.title,
    isNew: metadata.new,
  }))
  const items = homeComponents(entries).map(
    ({ kind, slug, title, name, frame }) => ({
      kind,
      slug,
      title,
      name,
      frame,
      href: detailPath("components", slug),
    })
  )
  return { entries, items }
}
