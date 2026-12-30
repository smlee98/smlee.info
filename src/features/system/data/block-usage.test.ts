import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

import registry from "../../../../registry.json"
import { indexBlockUsage, usedComponents } from "./block-usage"
import { patterns } from "./showcase"

describe("component and block links", () => {
  it.each([
    ["ToggleGroup", "Segment"],
    ["Dialog", "Modal"],
    ["Collapsible", "Disclosure"],
    ["DropdownMenu", "Dropdown"],
    ["Progress", "ProgressBar"],
    ["Breadcrumb", "Breadcrumbs"],
    ["Textarea", "TextArea"],
    ["Combobox", "ComboBox"],
  ])("resolves %s to %s once", (name, expected) => {
    expect(
      usedComponents([{ name }, { name }]).map((item) => item.name)
    ).toEqual([expected])
  })

  it("links every public block both ways using the published example metadata", () => {
    const index = indexBlockUsage(registry.items)
    const declarations = new Map(
      registry.items.map((item) => [item.name, item.meta?.usage])
    )
    const pairs = new Set<string>()
    for (const { slug } of patterns.blocks) {
      const name = "demo-" + slug
      const usage = declarations.get(name) ?? []
      expect(usage.length, name).toBeGreaterThan(0)
      const published = JSON.parse(
        readFileSync("public/r/" + name + ".json", "utf8")
      ) as { meta: { usage: unknown } }
      expect(published.meta.usage, name).toEqual(usage)
      const controls = usedComponents(usage)
      expect(controls.length, name).toBeGreaterThan(0)
      for (const item of controls) {
        expect(index[item.slug], name).toContain(slug)
        pairs.add(item.slug + ":" + slug)
      }
      // A compound export such as SelectTrigger is represented by its parent
      // only when that parent also occurs in the same example and module.
      const roots = usage.filter((entry) => usedComponents([entry]).length)
      for (const entry of usage) {
        expect(
          roots.some(
            (root) =>
              root.path === entry.path && entry.name.startsWith(root.name)
          ),
          name + ": " + entry.name
        ).toBe(true)
      }
    }
    expect(Object.values(index).flat()).toHaveLength(pairs.size)
    expect(index["number-field"]).toEqual([
      "block-conditions",
      "block-saved-filters",
      "block-goal",
    ])
    expect(index.button).toContain("block-sign-in")
    expect(index.button).not.toContain("block-funnel")
  })
})
