import type { Usage } from "@/features/system/installation/usage"

import catalog from "./catalog.json"
import { patterns } from "./showcase"

// Some public gallery names describe a pattern rather than its JSX export.
const catalogAliases = new Map([
  ["Daylight", "TimeField"],
  ["ToggleGroup", "Segment"],
  ["Dialog", "Modal"],
  ["Collapsible", "Disclosure"],
  ["DropdownMenu", "Dropdown"],
  ["Progress", "ProgressBar"],
  ["Breadcrumb", "Breadcrumbs"],
])

export function usedComponents(usage: readonly Pick<Usage, "name">[]) {
  const names = new Set(
    usage.map(({ name }) => (catalogAliases.get(name) ?? name).toLowerCase())
  )
  return catalog.filter((item) => names.has(item.name.toLowerCase()))
}

type RegistryItem = {
  name: string
  meta?: { usage?: readonly Pick<Usage, "name">[] }
}

export function indexBlockUsage(items: readonly RegistryItem[]) {
  const usages = new Map(items.map((item) => [item.name, item.meta?.usage]))
  const index: Record<string, string[]> = {}
  for (const block of patterns.blocks) {
    const usage = usages.get("demo-" + block.slug)
    if (!usage) continue
    for (const { slug } of usedComponents(usage)) {
      ;(index[slug] ??= []).push(block.slug)
    }
  }
  return index
}
