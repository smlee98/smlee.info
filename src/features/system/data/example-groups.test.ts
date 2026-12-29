import { describe, expect, it } from "vitest"

import { catalog as playground } from "@/features/playground/catalog"
import { detailPath } from "@/features/system/navigation/detail-path"
import { normalize, searchItems } from "@/features/system/search/search"

import catalog from "./catalog.json"
import {
  exampleGroups,
  examplesOf,
  matchingBlocks,
  ownerOf,
  owningBlock,
} from "./example-groups"
import { groupComponents } from "./groups"
import { patterns } from "./showcase"

const docs = Object.keys(playground).map((slug) => ({ slug, title: slug }))
const components = (q: string) =>
  groupComponents(docs, "", q).flatMap((section) =>
    section.items.map((item) => item.slug)
  )
const blocks = (q: string) =>
  searchItems(
    patterns.blocks,
    normalize(q),
    (item) => [item.keywords, item.description, item.group],
    examplesOf
  ).map((item) => item.slug)

describe("catalog destinations", () => {
  it("keeps every registered detail reachable from one visible owner, without chains or cycles", () => {
    const all = components("")
    const parents = new Set([...all, ...blocks("")])
    const children = exampleGroups.flatMap(([, slugs]) => [...slugs])
    expect(children).toHaveLength(15 + 4 + 2)
    expect(new Set(children).size).toBe(children.length)
    expect(new Set(exampleGroups.map(([owner]) => owner)).size).toBe(
      exampleGroups.length
    )
    expect([...all, ...children].sort()).toEqual(
      [...catalog, ...docs].map((item) => item.slug).sort()
    )
    expect(blocks("")).toHaveLength(62)
    expect(children.filter(owningBlock)).toHaveLength(4)
    for (const [owner, slugs] of exampleGroups) {
      expect(parents.has(owner), owner).toBe(true)
      expect(ownerOf(owner)).toBeUndefined()
      expect(examplesOf(owner).map((item) => item.slug)).toEqual(slugs)
      for (const slug of slugs) {
        expect(ownerOf(slug)).toBe(owner)
        expect(parents.has(slug)).toBe(false)
        expect(detailPath("components", slug)).toBe("/components/view/" + slug)
      }
    }
    expect(detailPath("blocks", "block-sidebar")).toBe(
      "/components/blocks/sidebar"
    )
  })
  it("preserves names, titles and keywords in both search paths", () => {
    for (const item of catalog) {
      const owner = ownerOf(item.slug)
      if (!owner) continue
      for (const term of [item.slug, item.name, item.title, item.keywords]) {
        if (!term) continue
        if (owningBlock(item.slug)) {
          expect(blocks(term), term).toContain(owner)
          expect(
            matchingBlocks(normalize(term)).map((hit) => hit.block.slug),
            term
          ).toContain(owner)
        } else expect(components(term), term).toContain(owner)
        expect(components(term)).not.toContain(item.slug)
      }
    }
    for (const term of [
      "Radio Group",
      "RadioButtonGroup",
      "라디오",
      "배송 방법",
      "ㅂㅅㅂㅂ",
      "RadioButonGroup",
    ])
      expect(components(term)).toEqual(["radio-group"])
    for (const term of [
      "AppLayout",
      "앱 레이아웃",
      "Sidebar",
      "사이드바",
      "Navbar",
      "프로필 수정",
    ]) {
      expect(matchingBlocks(normalize(term))).toHaveLength(1)
      expect(components(term)).toEqual([])
    }
    expect(matchingBlocks("")).toEqual([])
  })
})
