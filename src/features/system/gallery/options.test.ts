import { readFileSync } from "node:fs"
import { expect, it } from "vitest"

import {
  decodeSettings,
  encodeSettings,
  exampleSource,
  options,
  settingFields,
} from "./options"

it.each(Object.entries(options))(
  "round trips every supported setting in %s, including the published source",
  (slug, fields) => {
    const { files } = JSON.parse(
      readFileSync("public/r/demo-" + slug + ".json", "utf8")
    ) as { files: { content: string }[] }
    const source = files[0].content
    const fieldsForCard = settingFields(slug, false)
    expect(fieldsForCard.length).toBeLessThanOrEqual(3)
    expect(encodeSettings(slug, {})).toBe("")
    const full = Object.fromEntries(
      Object.entries(fields).map(([key, choices]) => [
        key,
        choices[choices.length - 1],
      ])
    )
    expect(decodeSettings(slug, encodeSettings(slug, full))).toEqual(full)
    for (const [key, [, initial, ...choices]] of Object.entries(fields)) {
      expect(choices.length).toBeLessThan(36)
      expect(encodeSettings(slug, { [key]: initial })).toBe("")
      expect(encodeSettings(slug, { [key]: "unrecognized" })).toBe("")
      for (const value of choices) {
        const settings = { [key]: value }
        expect(decodeSettings(slug, encodeSettings(slug, settings))).toEqual(
          settings
        )
        expect(exampleSource(source, slug, settings)).not.toBe(source)
        expect(exampleSource(source, slug, settings)).toBe(
          source.replace(
            key + " = " + JSON.stringify(initial),
            key + " = " + JSON.stringify(value)
          )
        )
      }
    }
  }
)

it("keeps previously shared table links stable when a metric is added", () => {
  expect(decodeSettings("table", "1.table.1")).toEqual({ selection: false })
  expect(decodeSettings("table", "1.table.0.2")).toEqual({ pageSize: 6 })
  expect(
    encodeSettings("table", {
      selection: false,
      pageSize: 6,
      density: "compact",
      pagination: "manual",
    })
  ).toBe("1.table.1.2.1.1")
  expect(encodeSettings("table", { metric: "변경 수" })).toBe(
    "1.table.0.0.0.0.1"
  )
})

it("uses compact versioned links and rejects malformed or mismatched settings atomically", () => {
  expect(encodeSettings("switch", { size: "lg", digest: true })).toBe(
    "1.switch.2.0.1"
  )
  expect(decodeSettings("switch", "1.switch.2.0.1")).toEqual({
    size: "lg",
    digest: true,
  })
  for (const value of [
    "",
    "1.switch.",
    "1.switch.2.",
    "1.switch.1.1.1.1.1",
    "1.switch.1.9",
    "1.switch.2.-1",
    "1.switch.1.0x1",
    "1.switch.1.A",
    "2.switch.1",
    "1.tabs.1",
    "1.switch." + "1".repeat(4096),
  ]) {
    expect(decodeSettings("switch", value)).toEqual({})
  }
  expect(decodeSettings("__proto__", "1.__proto__.1")).toEqual({})
  expect(encodeSettings("constructor", {})).toEqual("")
})
