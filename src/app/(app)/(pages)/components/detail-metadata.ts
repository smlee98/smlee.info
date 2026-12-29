import type { Metadata } from "next"
import { notFound } from "next/navigation"

import catalog from "@/features/system/data/catalog.json"
import { patterns } from "@/features/system/data/showcase"
import { detailPath } from "@/features/system/navigation/detail-path"

type Tab = "components" | "blocks"

export function detailParams(tab: Tab) {
  const items = tab === "blocks" ? patterns.blocks : catalog
  return items.map(({ slug }) => ({
    slug: tab === "blocks" ? slug.slice("block-".length) : slug,
  }))
}

export function detailMetadata(tab: Tab, slug: string): Metadata {
  const item =
    tab === "blocks"
      ? patterns.blocks.find((block) => block.slug === "block-" + slug)
      : catalog.find((component) => component.slug === slug)
  if (!item) notFound()
  const path = detailPath(tab, item.slug)
  const title = tab === "blocks" ? item.title + " · " + item.name : item.name
  const description =
    "description" in item
      ? item.description
      : item.title + " 예제를 직접 조작하고 사용법과 코드를 확인해 보세요."
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  }
}
