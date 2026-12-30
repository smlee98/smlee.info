import { readFileSync } from "node:fs"
import { createElement as h } from "react"
import { getRegistryItemUrl, toasterSetup } from "@/utils/registry"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Button } from "@/components/ui/button"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { Progress, ProgressCircle } from "@/components/ui/progress"
import { catalog as playground } from "@/features/playground/catalog"
import catalog from "@/features/system/data/catalog.json"
import { ownerOf } from "@/features/system/data/example-groups"
import {
  groupComponents,
  groupKey,
  groups,
  resolveGroup,
  showcaseSections,
} from "@/features/system/data/groups"
import { promoted, samples } from "@/features/system/data/samples"
import {
  blockGroups,
  exhibitItems,
  exhibits,
  patterns,
} from "@/features/system/data/showcase"
import { examples } from "@/features/system/examples"
import { exampleSource, options } from "@/features/system/gallery/options"
import { detailPath } from "@/features/system/navigation/detail-path"
import { scenarios } from "@/features/system/scenarios"

import { components, topics, workflows } from "../data/collections"
import { directoryRows } from "../gallery/directory"
import { normalize } from "../search/search"

describe("studio component contracts", () => {
  it("keeps showcase routes distinct from MDX pages and resolves each pattern", () => {
    expect(new Set(exhibits.map(({ path }) => path)).size).toBe(3)
    for (const { id, path } of exhibits.slice(1)) {
      expect(playground).not.toHaveProperty(id)
      for (const item of exhibitItems(id))
        expect(item.href.startsWith(path + (id === "blocks" ? "/" : "?"))).toBe(
          true
        )
    }
    expect(
      exhibits.filter((item) => item.ready).map((item) => item.id)
    ).toEqual(["components", "blocks"])
    expect(patterns.blocks).toHaveLength(62)
    expect(patterns.templates).toHaveLength(3)
    const items = [...patterns.blocks, ...patterns.templates]
    expect(new Set(items.map(({ slug }) => slug)).size).toBe(items.length)
    for (const { slug } of patterns.templates)
      expect(examples[slug] ?? scenarios[slug]?.view).toBeDefined()
    for (const { slug } of patterns.blocks)
      expect(
        readFileSync(
          "src/features/system/blocks/" + slug.slice(6) + ".tsx",
          "utf8"
        )
      ).toMatch(/export (?:default |\{[^}]*\bdefault\b)/)
  })
  it("keeps all detail paths unique and separate from document and collection routes", () => {
    const paths = [
      ...catalog.map(({ slug }) => detailPath("components", slug)),
      ...patterns.blocks.map(({ slug }) => detailPath("blocks", slug)),
      ...Object.keys(playground).map((slug) => "/components/" + slug),
      ...exhibits.map(({ path }) => path),
    ]
    expect(new Set(paths).size).toBe(paths.length)
    for (const { slug } of catalog)
      expect(detailPath("components", slug)).toBe("/components/view/" + slug)
    for (const { slug } of patterns.blocks)
      expect(detailPath("blocks", slug)).toBe(
        "/components/blocks/" + slug.slice(6)
      )
    expect(exhibitItems("blocks").map(({ href }) => href)).toEqual(
      workflows.map(({ slug }) => detailPath("blocks", slug))
    )
  })
  it("keeps the 148 original and nine promoted slugs unique and resolves each preview", () => {
    expect(catalog).toHaveLength(148 + 9)
    expect(Object.keys(examples).sort()).toEqual(
      catalog.map((r) => r.slug).sort()
    )
  })
  it("connects each public lab to a searchable destination and keeps native matches first", () => {
    const entries = Object.keys(playground).map((slug) => ({
      slug,
      title: slug,
    }))
    const search = (q: string) =>
      groupComponents(entries, "", q).flatMap((section) =>
        section.items.map((item) => item.slug)
      )
    expect(promoted.size).toBe(9)
    expect(samples.filter((item) => promoted.has(item.slug))).toHaveLength(13)
    expect(new Set(samples.map((item) => item.id)).size).toBe(33)
    expect(samples).toHaveLength(33)
    for (const { id, label, slug, alias, scenario } of samples) {
      expect(scenarios[scenario]).toBeDefined()
      for (const term of [id, label, alias]) {
        if (term) {
          const key = ownerOf(slug) ?? slug
          if (topics.some((item) => item.slug === key))
            expect(
              directoryRows(false, normalize(term)).map((hit) => hit.item.slug),
              term
            ).toContain(key)
          else expect(search(term), term).toContain(key)
        }
      }
    }
    expect(search("NumberRoll")).toEqual(["number-value"])
    expect(search("NumberField")).toEqual(["number-field"])
    expect(search("NumberStepper")).toEqual(["number-field"])
  })
  it("mixes existing and new examples once in each functional group", () => {
    const entries = Object.keys(playground).map((slug) => ({
      slug,
      title: slug,
    }))
    const sections = groupComponents(entries, "", "")
    expect(sections.map((section) => section.group)).toEqual(groups)
    const all = sections.flatMap((section) =>
      section.items.map((item) => item.slug)
    )
    expect(all).toEqual(components.map((item) => item.slug))
    expect(new Set(all).size).toEqual(all.length)
    const buttons = groupComponents(entries, "누르기와 선택", "")[0].items.map(
      (item) => item.slug
    )
    expect(buttons).toEqual(
      expect.arrayContaining([
        "button",
        "toggle-button",
        "emoji-reaction-button",
      ])
    )
    expect(
      groupComponents(entries, "누르기와 선택", "복사")[0].items[0].exampleSlug
    ).toBe("copy-button")
    expect(
      groupComponents(entries, "누르기와 선택", "체크박스".normalize("NFD"))[0]
        .items
    ).toHaveLength(1)
  })
  it("uses unique stable group keys and still reads Korean bookmarks", () => {
    const labels = [...new Set([...groups, ...blockGroups])]
    const keys = labels.map(groupKey)
    expect(new Set(keys).size).toBe(labels.length)
    for (const label of labels) {
      const key = groupKey(label)!
      expect(key).toMatch(/^[a-z]+(-[a-z]+)*$/)
      expect(resolveGroup(labels, key)).toBe(label)
      expect(resolveGroup(labels, label)).toBe(label)
    }
    expect(resolveGroup(groups, "analytics")).toBe("")
    expect(resolveGroup(blockGroups, "analytics")).toBe("기록과 협업")
    expect(resolveGroup(groups, "폼")).toBe("입력과 편집")
  })
  it("curates interactive demos once without changing the category inventory", () => {
    const entries = Object.keys(playground).map((slug) => ({
      slug,
      title: slug,
    }))
    const inventory = groupComponents(entries, "", "")
    const [first, ...rest] = showcaseSections(inventory, "", "")
    expect(first.items.map((i) => i.slug)).toEqual([
      "time-field",
      "switch",
      "bottom-tab",
    ])
    const all = [first, ...rest].flatMap((section) => section.items)
    expect(all.map((i) => i.slug).sort()).toEqual(
      components.map((i) => i.slug).sort()
    )
    for (const item of all) {
      expect(["single", "group", "scene", "wide"]).toContain(item.frame)
      expect(
        item.title && item.behavior && item.playback && item.verify
      ).toBeTruthy()
    }
    for (const group of groups)
      expect(showcaseSections(inventory, group, "")).toEqual(
        groupComponents(entries, group, "")
      )
  })
  it("preserves the trigger as a single button and keeps the child's classes", () => {
    const html = renderToStaticMarkup(
      h(
        Dialog,
        null,
        h(
          DialogTrigger,
          { asChild: true },
          h(
            Button,
            { className: "profile-action", variant: "outline" },
            "프로필 보기"
          )
        )
      )
    )
    expect(html.match(/<button/g)).toHaveLength(1)
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain("profile-action")
  })
  it("uses a single disabled slotted link during loading and preserves its name", () => {
    const html = renderToStaticMarkup(
      h(
        Button,
        { asChild: true, loading: true },
        h("a", { href: "/blog" }, "글 보기")
      )
    )
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain("글 보기")
    expect(html).not.toContain("href=")
    expect(html).not.toContain("<button")
  })
  it("keeps links enabled without loading", () => {
    expect(
      renderToStaticMarkup(
        h(Button, { asChild: true }, h("a", { href: "/blog" }, "블로그"))
      )
    ).toContain('href="/blog"')
  })
  it("clamps out-of-range progress and distinguishes unknown progress from zero", () => {
    for (const Widget of [Progress, ProgressCircle]) {
      expect(renderToStaticMarkup(h(Widget, { value: -3 }))).toContain(
        'aria-valuenow="0"'
      )
      expect(renderToStaticMarkup(h(Widget, { value: 88, max: 50 }))).toContain(
        'aria-valuenow="50"'
      )
      expect(renderToStaticMarkup(h(Widget, { value: null }))).not.toContain(
        "aria-valuenow"
      )
    }
  })
  it.each(Object.entries(options))(
    "reflects only supported settings in copied %s code",
    (slug, fields) => {
      const source = readFileSync(
        "src/features/system/examples/" + slug + ".tsx",
        "utf8"
      ).replaceAll("\r\n", "\n")
      expect(exampleSource(source, slug, {})).toEqual(source)
      for (const [name, [, initial, ...choices]] of Object.entries(fields)) {
        expect(exampleSource(source, slug, { [name]: 'x";throw' })).toEqual(
          source
        )
        for (const value of choices) {
          const before = name + " = " + JSON.stringify(initial)
          const after = name + " = " + JSON.stringify(value)
          expect(source).toContain(before)
          expect(exampleSource(source, slug, { [name]: value })).toEqual(
            source.replace(before, after)
          )
        }
      }
    }
  )
  it("keeps motion reduction for both panels and floating surfaces", () => {
    const motion = JSON.parse(
      readFileSync("public/r/studio-motion.json", "utf8")
    ) as { css: Record<string, Record<string, unknown>> }
    const reduced = Object.keys(
      motion.css["@media (prefers-reduced-motion: reduce)"]
    ).join()
    expect(reduced).toContain("tabs-indicator")
    expect(reduced).toContain("sonner-toast")
  })
  it("keeps one accessible label and a decorative three-dot loader while busy", () => {
    const markup = renderToStaticMarkup(
      h(Button, { loading: true, size: "lg" }, "저장하기")
    )
    expect(markup.match(/저장하기/g)).toHaveLength(1)
    expect(markup).toContain('data-slot="lab-loading-dots"')
    expect(markup.match(/animation-delay:/g)).toHaveLength(3)
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toContain('disabled=""')
  })
  it("publishes every example and all its local dependencies without stale source", () => {
    const { items } = JSON.parse(
      readFileSync("public/r/registry.json", "utf8")
    ) as { items: { name: string }[] }
    const registered = items.map((item) => item.name)
    const visited = new Set<string>()
    function verify(name: string, ancestors: string[]) {
      expect(ancestors).not.toContain(name)
      if (visited.has(name)) return
      // A stale file from a previous build must not mask a missing manifest entry.
      expect(
        registered,
        name + " is missing from the registry index"
      ).toContain(name)
      visited.add(name)
      const item = JSON.parse(
        readFileSync("public/r/" + name + ".json", "utf8")
      ) as {
        name: string
        files: { path: string; content: string }[]
        registryDependencies?: string[]
        dependencies?: string[]
        docs?: string
      }
      expect(item.name).toBe(name)
      if (
        name.startsWith("demo-") &&
        item.files.some((file) => file.content.includes('from "sonner"'))
      ) {
        expect(item.dependencies, name).toContain("sonner")
        expect(item.registryDependencies, name).toContain(
          getRegistryItemUrl("sonner")
        )
        expect(item.docs, name).toBe(toasterSetup)
        expect(item.files[0].content, name).not.toContain("<Toaster")
      }
      for (const file of item.files) {
        expect(file.content.replaceAll("\r\n", "\n"), file.path).toBe(
          readFileSync(file.path, "utf8").replaceAll("\r\n", "\n")
        )
      }
      for (const dep of item.registryDependencies ?? []) {
        const child = new URL(dep).pathname
          .split("/")
          .pop()!
          .replace(/\.json$/, "")
        expect(dep).toBe(getRegistryItemUrl(child))
        verify(child, [...ancestors, name])
      }
    }
    for (const slug of Object.keys(playground)) {
      verify(slug, [])
      verify("demo-" + slug, [])
    }
    for (const { slug } of catalog) verify("demo-" + slug, [])
    for (const { slug } of patterns.blocks) verify("demo-" + slug, [])
    for (const slug of Object.keys(scenarios)) verify("demo-" + slug, [])
    for (const name of [
      "switch",
      "slider",
      "lab-navigation",
      "surface",
      "typography-text",
    ])
      verify(name, [])
    expect([...visited].sort()).toEqual(registered.sort())
  })
})
