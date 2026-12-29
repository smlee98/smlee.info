import catalog from "@/features/system/data/catalog.json"
import {
  archivedBlocks,
  patterns,
  type Exhibit,
} from "@/features/system/data/showcase"
import type { Item } from "@/features/system/gallery/model"
import { scenarios } from "@/features/system/scenarios"

export function resolveDetail(
  tab: Exhibit,
  component: string
): Item | undefined {
  if (!component) return
  if (tab === "blocks") {
    const block = patterns.blocks.find((row) => row.slug === component)
    if (block) return { ...block, frame: "wide", block }
    if (!archivedBlocks.has(component)) return
  }
  const pattern =
    tab === "templates"
      ? patterns.templates.find((item) => item.slug === component)
      : undefined
  if (tab === "templates" && !pattern) return
  if (Object.hasOwn(scenarios, component))
    return {
      name: scenarios[component].name,
      slug: component,
      group: "",
      keywords: "",
    }
  const item = catalog.find((item) => item.slug === component)
  if (item && pattern) return { ...item, title: pattern.title, frame: "wide" }
  return item
}
