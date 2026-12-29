import { createHash } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, it } from "vitest"

import baseline from "./ui-integrity.json"

// Changes to the baseline are reviewed together with an intentional UI update.
it("preserves installed UI files, including additions and removals", () => {
  const dirs = ["src/components/ui", "src/components/base/ui"]
  const paths = [
    ...dirs.flatMap((dir) =>
      readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => !entry.isDirectory())
        .map((entry) =>
          join(entry.parentPath, entry.name).replaceAll("\\", "/")
        )
    ),
    "components.json",
    "src/styles/shadcn-tailwind.css",
    "src/hooks/use-mobile.ts",
    "src/lib/utils.ts",
  ]
  expect(paths.sort()).toEqual(Object.keys(baseline).sort())
  for (const [path, expected] of Object.entries(baseline)) {
    const bytes = readFileSync(path, "utf8").replaceAll("\r\n", "\n")
    expect(createHash("sha256").update(bytes).digest("hex"), path).toBe(
      expected
    )
  }
})

it("never targets an installed UI path with an SML source", () => {
  const registry = JSON.parse(
    readFileSync("public/r/registry.json", "utf8")
  ) as {
    items: { name: string; files?: { path: string; target: string }[] }[]
  }
  for (const item of registry.items) {
    for (const file of item.files ?? []) {
      if (!file.path.startsWith("src/components/sml/")) continue
      expect(item.name).toMatch(/^sml-/)
      expect(file.target).toBe(file.path.replace(/^src\//, "@"))
    }
  }
})
