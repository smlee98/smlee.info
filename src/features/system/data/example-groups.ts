import { searchItems } from "@/features/system/search/search"

import catalog from "./catalog.json"
import { numberExamples } from "./samples"
import { patterns } from "./showcase"

// Only the public list changes. Detail routes and installation use the full catalog.
export const exampleGroups = [
  ["checkbox", ["checkbox-group", "checkbox-button-group"]],
  ["radio-group", ["radio-button-group"]],
  ["accordion", ["disclosure-group"]],
  ["input", ["text-field"]],
  ["field-error", ["error-message"]],
  ["select", ["inline-select", "cell-select"]],
  ["calendar", ["range-calendar"]],
  ["color-picker", ["cell-color-picker"]],
  ["slider", ["cell-slider"]],
  ["switch", ["cell-switch"]],
  ["button", ["pressable-feedback"]],
  ["line-chart", ["chart-tooltip"]],
  ["loader", ["chat-loader"]],
  ...numberExamples.map(({ owner, slug }) => [owner, [slug]] as const),
  ["block-sidebar", ["sidebar", "app-layout"]],
  ["block-section-nav", ["navbar"]],
  ["block-edit-profile", ["form"]],
] as const

const bySlug = new Map(catalog.map((item) => [item.slug, item]))
const owners = new Map<string, string>()
const children = new Map<string, typeof catalog>()
for (const [owner, slugs] of exampleGroups) {
  children.set(
    owner,
    slugs.map((slug) => {
      const item = bySlug.get(slug)
      if (!item || owners.has(slug)) throw new Error("Invalid example " + slug)
      owners.set(slug, owner)
      return item
    })
  )
}

export function ownerOf(slug: string) {
  return owners.get(slug)
}

export function examplesOf(slug: string) {
  return children.get(slug) ?? []
}

export function owningBlock(slug: string) {
  const owner = ownerOf(slug)
  return owner && owner.startsWith("block-")
    ? patterns.blocks.find((block) => block.slug === owner)
    : undefined
}

const blockExamples = catalog.filter((item) => owningBlock(item.slug))

export function matchingBlocks(query: string) {
  if (!query) return []
  const hits = searchItems(blockExamples, query, (item) => [item.keywords])
  return patterns.blocks.flatMap((block) => {
    const examples = hits.filter((item) => ownerOf(item.slug) === block.slug)
    return examples.length ? [{ block, examples }] : []
  })
}
