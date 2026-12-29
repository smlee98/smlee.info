import { readFileSync } from "node:fs"
import { expect, it } from "vitest"

import { exampleSource } from "@/features/system/gallery/options"

import { installCommand } from "./install-command"

it("keeps the registry target and version across CLI runners", () => {
  const target = "shadcn@latest add https://smlee.info/r/demo-button.json"
  const command = "npx " + target
  expect(installCommand(command, "npm")).toBe(command)
  expect(installCommand(command, "yarn")).toBe("yarn dlx " + target)
  expect(installCommand(command, "pnpm")).toBe("pnpm dlx " + target)
  expect(installCommand(command, "bun")).toBe("bunx " + target)
})
function registrySource(slug: string): string {
  const data = JSON.parse(
    readFileSync(`public/r/demo-${slug}.json`, "utf8")
  ) as { files: { content: string }[] }
  return data.files[0].content
}

it("copies live tab and switch selections without accepting unsupported values", () => {
  const tabs = registrySource("tabs")
  expect(tabs).toContain('selected = "overview"')
  expect(exampleSource(tabs, "tabs", { selected: "activity" })).toBe(
    tabs.replace('selected = "overview"', 'selected = "activity"')
  )
  expect(exampleSource(tabs, "tabs", { selected: "unknown" })).toBe(tabs)
  const switches = registrySource("switch")
  expect(switches).toContain("comments = true")
  expect(switches).toContain("digest = false")
  expect(
    exampleSource(switches, "switch", {
      size: "lg",
      comments: false,
      digest: true,
    })
  ).toBe(
    switches
      .replace('size = "default"', 'size = "lg"')
      .replace("comments = true", "comments = false")
      .replace("digest = false", "digest = true")
  )
})
