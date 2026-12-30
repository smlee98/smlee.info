import { describe, expect, it } from "vitest"

import { catalog as playground } from "@/features/playground/catalog"
import { detailPath } from "@/features/system/navigation/detail-path"
import { normalize, searchItems } from "@/features/system/search/search"

import { directoryRows } from "../gallery/directory"
import { scenarios } from "../scenarios"
import catalog from "./catalog.json"
import {
  checks,
  collections,
  components as representatives,
  screens,
  topics,
  workflows,
} from "./collections"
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
  it("explains child name matches without changing the representative search result", () => {
    const hits = (query: string) =>
      groupComponents(docs, "", query).flatMap(({ items }) => items)
    for (const [query, slug, exampleName] of [
      ["NumberRoll", "number-value", "NumberRoll"],
      ["number_stepper", "number-field", "NumberStepper"],
      ["RadioButtonGroup", "radio-group", "RadioButtonGroup"],
      ["RadioButonGroup", "radio-group", "RadioButtonGroup"],
    ]) {
      expect(hits(query)).toMatchObject([{ slug, exampleName }])
    }
    for (const query of [
      "배송 방법",
      "ㅂㅅㅂㅂ",
      "라디오",
      "Radio Group",

      "",
    ]) {
      expect(
        hits(query).find((item) => item.slug === "radio-group")?.exampleName
      ).toBeUndefined()
    }
    expect(hits("결제 주기")[0]).toMatchObject({
      slug: "radio-group",
      exampleSlug: "radio-button-group",
    })
    expect(hits("슬라이더")[0].slug).toBe("slider")
    expect(hits("슬라이더")[0].exampleSlug).toBeUndefined()
    expect(hits("셀 슬라이더")[0].exampleSlug).toBe("cell-slider")
    expect(hits("group").find((x) => x.slug === "checkbox")?.exampleName).toBe(
      "CheckboxGroup, CheckboxButtonGroup"
    )
    expect(hits("NumberField").map((i) => i.slug)).toEqual(["number-field"])
    expect(hits("RadioButtonGroup")[0].exampleSlug).toBe("radio-button-group")
  })

  it("keeps every registered detail reachable from one visible owner, without chains or cycles", () => {
    expect(components("")).toEqual(representatives.map((x) => x.slug))
    expect(
      [representatives, workflows, screens, topics, checks].map((x) => x.length)
    ).toEqual([69, 39, 7, 6, 5])
    const expected = [...catalog, ...docs, ...patterns.blocks]
      .map((x) => x.slug)
      .concat(Object.keys(scenarios))
    const parents = new Set(collections.map((item) => item.slug))
    const children = exampleGroups.flatMap(([, slugs]) => [...slugs])
    const sources = [...parents, ...children, ...checks]
    expect(parents.size).toBe(collections.length)
    expect(new Set(sources).size).toBe(sources.length)
    expect(sources.sort()).toEqual(expected.sort())
    expect(blocks("")).toHaveLength(patterns.blocks.length)
    expect(
      new Set(
        sources.map((x) =>
          detailPath(x.startsWith("block-") ? "blocks" : "components", x)
        )
      ).size
    ).toBe(expected.length)
    for (const [owner, slugs] of exampleGroups) {
      expect(parents.has(owner), owner).toBe(true)
      expect(ownerOf(owner)).toBeUndefined()
      expect(examplesOf(owner).map((item) => item.slug)).toEqual(slugs)
      for (const slug of slugs) {
        expect(ownerOf(slug)).toBe(owner)
        expect(parents.has(slug)).toBe(false)
        const block = slug.startsWith("block-")
        expect(detailPath(block ? "blocks" : "components", slug)).toBe(
          block
            ? "/components/blocks/" + slug.slice(6)
            : slug.startsWith("scenario-")
              ? "/components?component=" + slug
              : Object.hasOwn(playground, slug)
                ? "/components/" + slug
                : "/components/view/" + slug
        )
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
        } else if (topics.some((x) => x.slug === owner))
          expect(
            directoryRows(false, normalize(term)).map((x) => x.item.slug),
            term
          ).toContain(owner)
        else expect(components(term), term).toContain(owner)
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
