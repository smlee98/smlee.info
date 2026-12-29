import { beforeAll, describe, expect, it } from "vitest"

import { createPublicApi } from "./public-api"

let api: ReturnType<typeof createPublicApi>
beforeAll(() => {
  const modules = [
    "button",
    "date-picker",
    "resizable",
    "command",
    "calendar",
    "toggle-group",
    "switch",
    "agent-progress",
    "lab-navigation",
    "interactive-display",
    "accordion",
    "lab-feedback",
    "floating-field",
  ]
  api = createPublicApi([
    ...modules.map((name) => "@/components/ui/" + name),
    "@/components/sml/switch",
    "@/components/sml/bottom-tab",
    "@/components/sml/slider",
  ])
}, 30_000)

function field(module: string, name: string, prop: string) {
  return api({
    name,
    path: "@/components/ui/" + module,
    props: [],
  }).fields.find((entry) => entry.name === prop)
}

describe("showcase public API", () => {
  it("resolves custom controls independently of the original UI paths", () => {
    for (const [slug, name, prop] of [
      ["switch", "Switch", "onCheckedChange"],
      ["bottom-tab", "BottomTab", "onValueChange"],
      ["slider", "Slider", "labels"],
    ]) {
      const path = "@/components/sml/" + slug
      expect(
        api({ path, name, props: [prop] }).fields.map((f) => f.name)
      ).toContain(prop)
    }
  })
  it("resolves variant unions and product defaults instead of demo settings", () => {
    expect(field("button", "Button", "size")).toMatchObject({
      optional: true,
      defaultValue: '"default"',
    })
    expect(field("button", "Button", "variant")?.type).toContain(
      '"destructive-soft"'
    )
    expect(field("button", "Button", "loading")?.defaultValue).toBe("false")
    expect(field("button", "Button", "radius")).toBeUndefined()
    expect(field("lab-feedback", "CheckResult", "variant")?.defaultValue).toBe(
      '"pop"'
    )
  })
  it("separates controlled values from initial state", () => {
    expect(field("switch", "Switch", "checked")?.type).toBe("boolean")
    expect(field("switch", "Switch", "defaultChecked")?.optional).toBe(true)
    expect(field("switch", "Switch", "onCheckedChange")?.type).toContain(
      "=> void"
    )
    expect(field("lab-navigation", "BottomTab", "value")?.optional).toBe(false)
    expect(field("lab-navigation", "BottomTab", "defaultValue")).toBeUndefined()
    expect(
      field("floating-field", "FloatingField", "placeholder")
    ).toBeUndefined()
  })
  it("retains required data, callbacks and defaults", () => {
    expect(field("interactive-display", "DataGrid", "rows")?.optional).toBe(
      false
    )
    expect(
      field("interactive-display", "DataGrid", "pageSize")?.defaultValue
    ).toBe("8")
    expect(field("interactive-display", "DataGrid", "onEdit")?.type).toContain(
      "id: string"
    )
    expect(
      field("agent-progress", "ApprovalCard", "onDecision")?.type
    ).toContain("string | null")
  })
  it("keeps input bounds and inherited product-specific options", () => {
    for (const [module, name, prop] of [
      ["date-picker", "DateField", "defaultValue"],
      ["date-picker", "DatePicker", "min"],
      ["date-picker", "TimeField", "required"],
      ["resizable", "ResizablePanelGroup", "orientation"],
      ["resizable", "ResizablePanel", "minSize"],
      ["command", "CommandItem", "onSelect"],
    ])
      expect(field(module, name, prop), name + "." + prop).toBeDefined()
    expect(field("button", "Button", "onDragEnter")).toBeUndefined()
  })

  it("preserves both sides of date and selection unions", () => {
    expect(field("calendar", "Calendar", "mode")?.type).toBe(
      '"single" | "range"'
    )
    expect(field("calendar", "Calendar", "selected")?.type).toBe(
      "Date | DateRange"
    )
    expect(field("calendar", "Calendar", "onSelect")?.type).toContain(
      "range: DateRange"
    )
    expect(field("toggle-group", "ToggleGroup", "value")?.type).toBe(
      "string | string[]"
    )
  })
  it("marks conditional members and does not invent properties", () => {
    expect(field("accordion", "Accordion", "collapsible")?.conditional).toBe(
      true
    )
    expect(field("accordion", "Accordion", "type")?.type).toContain("multiple")
    expect(
      api({
        name: "SearchLoader",
        path: "@/components/ui/lab-feedback",
        props: [],
      }).fields
    ).toEqual([])
    expect(() => field("button", "Absent", "type")).toThrow(/Missing UI export/)
  })
})
