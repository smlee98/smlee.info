import { existsSync, readdirSync, readFileSync } from "node:fs"
import { registrySchema } from "shadcn/schema"
import ts from "typescript"
import { describe, expect, it } from "vitest"

import aliases from "@/features/smlee/catalog/aliases.json"
import entries from "@/features/smlee/catalog/entries.json"
import library from "@/features/smlee/catalog/library.json"

import {
  demoWrappers,
  systemRegistry,
  validateRegistry,
} from "./system-registry.mjs"
import protectedFiles from "./ui-integrity.json"

describe("SMLEE registry", () => {
  it("binds every sample to its own default demo and its owner", () => {
    const demos = demoWrappers()
    expect(demos).toHaveLength(entries.length)
    expect(new Set(demos.map((item) => item.target)).size).toBe(entries.length)
    entries.forEach((entry, index) => {
      const wrapper = demos[index]
      expect(wrapper.text).toContain('sample="' + entry.slug + '"')
      expect(wrapper.text).toContain("examples/" + entry.owner + '"')
      expect(wrapper.text).toContain("data-smlee")
      expect(wrapper.text).toContain("foundations/base.css")
    })
  })
  it("stops before writing overlapping targets, cycles and missing links", () => {
    const source = {
      name: "first",
      type: "registry:component" as const,
      files: [
        {
          type: "registry:file" as const,
          path: "one.ts",
          target: "@features/smlee/index.ts",
        },
      ],
    }
    const other = {
      ...source,
      name: "second",
      files: [{ ...source.files[0], path: "two.ts" }],
    }
    expect(() => validateRegistry([source, other])).toThrow("Target conflict")
    expect(() => validateRegistry([source, source])).toThrow("Duplicate")
    const dependency = "https://smlee.info/r/second.json"
    expect(() =>
      validateRegistry([{ ...source, registryDependencies: [dependency] }])
    ).toThrow("Missing item")
    expect(() =>
      validateRegistry([
        { ...source, registryDependencies: [dependency] },
        {
          ...other,
          files: [],
          registryDependencies: ["https://smlee.info/r/first.json"],
        },
      ])
    ).toThrow("Dependency cycle")
  })
  it("ships the full installable catalog and keeps public aliases connected", () => {
    const items = systemRegistry()
    const names = new Map(items.map((item) => [item.name, item]))
    expect(
      registrySchema.safeParse({
        name: "smlee",
        homepage: "https://smlee.info/components",
        items,
      }).success
    ).toBe(true)
    expect(entries.length).toBe(238)
    const units = entries.filter((entry) =>
      ["component", "block"].includes(entry.kind)
    )
    expect(units.length).toBe(108)
    for (const entry of entries) {
      const files = names.get("demo-" + entry.slug)?.files
      expect(files?.[0].target).toBe(
        "@features/smlee/demos/" + entry.slug + ".tsx"
      )
      expect(files?.[1].path).toBe(
        "src/features/smlee/examples/" + entry.owner + ".tsx"
      )
    }
    for (const unit of units) {
      const files = names.get("smlee-" + unit.slug)?.files
      const main = unit.kind === "component" ? "source.tsx" : "view.tsx"
      expect(files?.[0].path).toBe(
        "src/features/smlee/" + unit.kind + "s/" + unit.slug + "/" + main
      )
      expect(files?.map((f) => f.path.split("/").at(-1))).toEqual(
        expect.arrayContaining(["index.ts", "props.ts", "style.css", main])
      )
    }
    for (const [alias, replacement] of Object.entries(aliases)) {
      expect(names.get(alias)?.registryDependencies).toEqual([
        "https://smlee.info/r/" + replacement + ".json",
      ])
    }
    for (const source of library)
      expect(names.get(source.name)?.files?.[0].path).toBe(source.path)
  })
  it("exports each component from its installed shadcn copy", () => {
    const registry = new Map(systemRegistry().map((item) => [item.name, item]))
    const components = entries.filter((item) => item.kind === "component")
    expect(components).toHaveLength(69)
    for (const { slug } of components) {
      const dir = "src/features/smlee/components/" + slug
      const entry = readFileSync(dir + "/index.ts", "utf8")
      const source = readFileSync(dir + "/source.tsx", "utf8")
      const publicName = entry.match(
        /export\s*\{\s*(\w+)[^}]*\}\s*from "\.\/source"/
      )?.[1]
      expect(publicName, slug).toBeTruthy()
      expect(source, slug).toContain("export function " + publicName + "(")
      expect(registry.get("smlee-" + slug)?.meta?.exportName).toBe(publicName)
      expect(existsSync(dir + "/view.tsx"), slug).toBe(false)
      const shipped = registry
        .get("smlee-" + slug)
        ?.files?.map((file) => file.path)
      const copies = readdirSync(dir).filter((file) => file.endsWith(".tsx"))
      expect(copies, slug).toContain("source.tsx")
      for (const copy of copies) {
        const path = dir + "/" + copy
        const text = readFileSync(path, "utf8")
        const origin = text.match(
          /^\/\/ Adapted from (src\/components\/(?:base\/)?ui\/[\w-]+\.tsx?)\r?\n/
        )?.[1]
        expect(origin, path).toBeDefined()
        expect(Object.hasOwn(protectedFiles, origin!), path).toBe(true)
        expect(shipped, path).toContain(path)
        expect(text, path).not.toMatch(
          /from ["']@\/components\/(?:base\/)?ui\//
        )
      }
    }
  })
  it("keeps shared controls tied to protected shadcn originals", () => {
    const paths = readdirSync("src/features/smlee/primitives")
      .filter((name) => name.endsWith(".tsx") && name !== "index.tsx")
      .map((name) => "primitives/" + name)
    for (const path of [...paths, "components/sidebar.tsx"]) {
      const text = readFileSync("src/features/smlee/" + path, "utf8")
      const origin = text
        .split(/\r?\n/, 1)[0]
        .replace(/^\/\/ Adapted from /, "")
      expect(Object.hasOwn(protectedFiles, origin), path).toBe(true)
      expect(text, path).not.toMatch(/from ["']@\/components\/(?:base\/)?ui\//)
    }
  })
  it("composes blocks and screens only from public SMLEE components", () => {
    const root = "src/features/smlee/"
    const blocks = entries.filter((entry) => entry.kind === "block")
    const screens = readdirSync(root + "screens").filter((name) =>
      name.endsWith(".tsx")
    )
    expect(blocks).toHaveLength(39)
    expect(screens).toHaveLength(7)
    const files = blocks
      .map(({ slug }) => {
        const dir = root + "blocks/" + slug
        expect(
          readdirSync(dir).filter((name) => name.endsWith(".tsx")),
          slug
        ).toEqual(["view.tsx"])
        return dir + "/view.tsx"
      })
      .concat(screens.map((name) => root + "screens/" + name))
    for (const file of files) {
      const text = readFileSync(file, "utf8")
      const sourceFile = ts.createSourceFile(
        file,
        text,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX
      )
      const imports = ts
        .preProcessFile(text, true, true)
        .importedFiles.map((i) => i.fileName)
      const publicComponent = /^@\/features\/smlee\/components\/[\w-]+$/
      expect(
        imports.some((id) => publicComponent.test(id)),
        file
      ).toBe(true)
      for (const id of imports) {
        if (
          [
            "react",
            "lucide-react",
            "./style.css",
            "./screens.css",
            "./props",
          ].includes(id)
        )
          continue
        expect(id, file).toMatch(publicComponent)
      }
      const localControls: string[] = []
      function check(node: ts.Node) {
        if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
          const tag = node.tagName.getText(sourceFile)
          if (/^[a-z]/.test(tag)) {
            const interactive =
              /^(a|button|input|select|textarea|option|label|fieldset|legend|dialog|progress|meter|table|details|summary)$/.test(
                tag
              )
            const events = node.attributes.properties.some(
              (prop) =>
                ts.isJsxAttribute(prop) &&
                (/^(onClick|onPointerDown|onChange|onInput|onPress)$/.test(
                  prop.name.getText(sourceFile)
                ) ||
                  (prop.name.getText(sourceFile) === "role" &&
                    /"(button|checkbox|switch|slider|option|tab|radio|combobox|listbox)"/.test(
                      prop.initializer?.getText(sourceFile) ?? ""
                    )))
            )
            if (interactive || events)
              localControls.push(
                tag +
                  " at line " +
                  (sourceFile.getLineAndCharacterOfPosition(node.getStart())
                    .line +
                    1)
              )
          }
        }
        ts.forEachChild(node, check)
      }
      check(sourceFile)
      expect(localControls, file).toEqual([])
    }
  })
  it("keeps the new gallery and theme out of shared portfolio pages", () => {
    for (const file of [
      "src/app/(app)/layout.tsx",
      "src/app/(app)/page.tsx",
      "src/styles/globals.css",
      "src/components/command/command-menu.tsx",
      "src/features/portfolio/components/components.tsx",
      "src/features/portfolio/components/download-actions.tsx",
      "src/features/portfolio/components/flip-sentences.tsx",
      "src/components/mdx/mdx-code-block.tsx",
    ]) {
      expect(readFileSync(file, "utf8"), file).not.toContain("features/smlee")
    }
    const css = readFileSync("src/styles/globals.css", "utf8")
    expect(css).toContain('@import "./primitives.css"')
    expect(css).toContain('@import "./lab-core.css"')
    expect(
      readFileSync("src/features/smlee/docs/environment.tsx", "utf8")
    ).not.toContain("setTheme(")
  })
  it("publishes the same sources and dependencies as the catalog", () => {
    const manifest = JSON.parse(
      readFileSync("public/r/registry.json", "utf8")
    ) as { items: { name: string }[] }
    const names = new Set(manifest.items.map((item) => item.name))
    for (const item of systemRegistry()) {
      expect(names.has(item.name), item.name).toBe(true)
      const published = JSON.parse(
        readFileSync("public/r/" + item.name + ".json", "utf8")
      ) as {
        files?: { path: string; target: string; content: string }[]
        registryDependencies?: string[]
      }
      expect(published.registryDependencies ?? []).toEqual(
        item.registryDependencies ?? []
      )
      for (const f of published.files ?? []) {
        expect(existsSync(f.path), f.path).toBe(true)
        expect(f.content.replaceAll("\r\n", "\n")).toEqual(
          readFileSync(f.path, "utf8").replaceAll("\r\n", "\n")
        )
      }
    }
  })
})
