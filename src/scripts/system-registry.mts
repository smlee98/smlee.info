import { existsSync, readFileSync } from "node:fs"
import { parse, type Container } from "postcss"
import { registrySchema, type Registry } from "shadcn/schema"
import ts from "typescript"

import { usedComponents } from "../features/system/data/block-usage"
import { docs } from "../features/system/data/documents"
import { patterns } from "../features/system/data/showcase"
import { getRegistryItemUrl, toasterSetup } from "../utils/registry"
import { createPublicApi } from "./public-api.js"

// Extract only props actually used in the public example, not the entire UI API.
// Keeping this in the build avoids shipping a TSX parser to the browser.
function exampleUsage(source: ts.SourceFile) {
  const modules = new Map<string, { path: string; name: string }>()
  for (const statement of source.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      !ts.isStringLiteral(statement.moduleSpecifier)
    )
      continue
    const path = statement.moduleSpecifier.text
    const names = statement.importClause?.namedBindings
    if (
      !/^@\/components\/(ui|sml)\//.test(path) ||
      !names ||
      !ts.isNamedImports(names)
    )
      continue
    for (const member of names.elements)
      modules.set(member.name.text, {
        path,
        name: (member.propertyName ?? member.name).text,
      })
  }
  const usage = new Map<string, Set<string>>()
  function collect(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const name = node.tagName.getText(source)
      if (modules.has(name)) {
        const props = usage.get(name) ?? new Set<string>()
        for (const attribute of node.attributes.properties) {
          if (ts.isJsxAttribute(attribute))
            props.add(attribute.name.getText(source))
        }
        usage.set(name, props)
      }
    }
    ts.forEachChild(node, collect)
  }
  collect(source)
  return Array.from(usage, ([name, props]) => ({
    ...modules.get(name)!,
    props: [...props],
  }))
}

// The gallery has its own lazy loader. Only the distributable manifest needs these items.
export function systemRegistry() {
  const items: Registry["items"] = []
  const names = new Set<string>()
  const read = (path: string) => readFileSync(path, "utf8")
  const catalog = JSON.parse(read("src/features/system/data/catalog.json")) as {
    slug: string
    name: string
  }[]
  const styles = "studio-motion"
  const primitives = "studio-primitives"
  function css(parent: Container): Record<string, unknown> {
    const result: Record<string, unknown> = {}
    parent.each((node) => {
      // PostCSS keeps priority separate from the value. The CLI groups media
      // queries across items, so a reduced-motion reset can precede its base rule.
      if (node.type === "decl") {
        result[node.prop] = node.important
          ? node.value + " !important"
          : node.value
      }
      if (node.type === "rule" || node.type === "atrule") {
        const key =
          node.type === "rule"
            ? node.selector
            : "@" + node.name + " " + node.params
        result[key] = Object.assign({}, result[key], css(node))
      }
    })
    return result
  }
  // The CLI merges nested pseudo-class declarations into the parent rule.
  // Expand them first; :is() keeps the selector list and nesting specificity.
  function registryStyles(source: string) {
    const root = parse(source)
    root.walkRules((rule) => {
      const parent = rule.parent
      if (parent?.type !== "rule") return
      if (!/^&:[\w-]+$/.test(rule.selector)) {
        throw new Error(
          "Unsupported nested registry selector: " + rule.selector
        )
      }
      rule.selector = ":is(" + parent.selector + ")" + rule.selector.slice(1)
      parent.after(rule.remove())
    })
    return css(root)
  }
  items.push({
    name: primitives,
    type: "registry:style",
    css: registryStyles(read("src/styles/primitives.css")),
  })
  items.push({
    name: styles,
    registryDependencies: [getRegistryItemUrl(primitives)],
    type: "registry:style",
    css: registryStyles(
      read("src/styles/panels.css") +
        "\n" +
        read("src/styles/floating-panels.css")
    ),
  })
  const labStyles: Record<string, string[]> = {
    "lab-core": [
      "sml-button",
      "button",
      "item",
      "dropdown-menu",
      "context-menu",
      "select",
      "tabs",
      "alert-dialog",
      "sheet",
      "sonner",
    ],
    "lab-forms": ["sml-switch", "checkbox", "floating-field", "accordion"],
    "sml/controls": ["sml-segment", "sml-slider"],
    "lab-feedback": [
      "lab-feedback",
      "progress",
      "spinner",
      "sml-skeleton",
      "toggle",
      "number-value",
      "emoji-reaction-button",
    ],
    "lab-motion": [
      "lab-motion",
      "sml-bottom-tab",
      "lab-text",
      "display",
      "interactive-display",
    ],
  }
  for (const name of Object.keys(labStyles))
    items.push({
      name: name.replace("/", "-") + "-style",
      type: "registry:style",
      registryDependencies: [getRegistryItemUrl(primitives)],
      css: css(parse(read("src/styles/" + name + ".css"))),
    })
  // A public route can be a narrow adapter for a shared SML implementation.
  // Follow the same imports used for installation, including re-exports.
  const usageByName = new Map<string, ReturnType<typeof exampleUsage>>()
  const toasts = new Set<string>()
  function visit(
    name: string,
    path: string,
    kind: "registry:ui" | "registry:hook" | "registry:block",
    title?: string
  ) {
    if (names.has(name)) return
    names.add(name)
    const source = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest)
    const nested: ReturnType<typeof exampleUsage> = []
    let implementation: string | undefined
    const packages = new Set<string>()
    const dependencies = new Set<string>()
    if (name.startsWith("demo-block-"))
      dependencies.add(getRegistryItemUrl(primitives))
    for (const [style, components] of Object.entries(labStyles))
      if (components.includes(name))
        dependencies.add(getRegistryItemUrl(style.replace("/", "-") + "-style"))
    if (
      kind === "registry:ui" &&
      (source.text.includes("--ui-") ||
        ["skeleton", "progress", "number-value"].includes(name))
    )
      dependencies.add(getRegistryItemUrl(primitives))
    if (
      [
        "tabs",
        "accordion",
        "dialog",
        "popover",
        "select",
        "sheet",
        "drawer",
        "dropdown-menu",
        "context-menu",
        "hover-card",
        "tooltip",
        "sonner",
      ].includes(name)
    )
      dependencies.add(getRegistryItemUrl(styles))
    for (const stmt of source.statements) {
      if (!ts.isImportDeclaration(stmt) && !ts.isExportDeclaration(stmt))
        continue
      if (!stmt.moduleSpecifier || !ts.isStringLiteral(stmt.moduleSpecifier))
        continue
      const from = stmt.moduleSpecifier.text
      if (from === "@/lib/utils" || from === "react") continue
      if (/^@\/(components\/(ui|sml)|hooks)\//.test(from)) {
        const dep = from.startsWith("@/components/sml/")
          ? from.slice("@/components/".length).replaceAll("/", "-")
          : from.split("/").at(-1)!
        const base = "src/" + from.slice(2)
        visit(
          dep,
          base + (existsSync(base + ".tsx") ? ".tsx" : ".ts"),
          from.startsWith("@/hooks/") ? "registry:hook" : "registry:ui"
        )
        if (from.startsWith("@/components/sml/")) {
          implementation ??= dep
          nested.push(...(usageByName.get(dep) ?? []))
          if (toasts.has(dep)) toasts.add(name)
        }
        dependencies.add(getRegistryItemUrl(dep))
      } else {
        if (from.startsWith(".") || from.startsWith("@/"))
          throw Error("Unresolved registry import: " + path + " → " + from)
        packages.add(
          from
            .split("/")
            .slice(0, from.startsWith("@") ? 2 : 1)
            .join("/")
        )
      }
    }
    // A hosted demo needs one layout-level receiver, not a Toaster per card.
    if (packages.has("sonner")) toasts.add(name)
    const needsToaster = kind === "registry:block" && toasts.has(name)
    const merged = new Map<string, ReturnType<typeof exampleUsage>[number]>()
    for (const entry of [...exampleUsage(source), ...nested]) {
      const key = entry.path + "#" + entry.name
      const previous = merged.get(key)
      merged.set(
        key,
        previous
          ? {
              ...entry,
              props: [...new Set([...previous.props, ...entry.props])],
            }
          : entry
      )
    }
    const all = [...merged.values()]
    usageByName.set(name, all)
    const roots = all.filter((component) => usedComponents([component]).length)
    const usage = name.startsWith("demo-block-")
      ? all.filter((entry) =>
          roots.some(
            (root) =>
              root.path === entry.path && entry.name.startsWith(root.name)
          )
        )
      : all
    if (needsToaster) {
      visit("sonner", "src/components/ui/sonner.tsx", "registry:ui")
      dependencies.add(getRegistryItemUrl("sonner"))
    }
    const target =
      kind === "registry:hook"
        ? "@hooks/" + name + ".ts"
        : kind === "registry:block"
          ? "@components/examples/" + name.slice(5) + ".tsx"
          : path.startsWith("src/components/sml/")
            ? "@components/" + path.slice("src/components/".length)
            : "@ui/" + name + ".tsx"
    const type = kind === "registry:block" ? "registry:component" : kind
    items.push({
      name,
      title,
      type: kind,
      ...(kind === "registry:block" && {
        meta: { usage, implementation },
        ...(needsToaster && { docs: toasterSetup }),
      }),
      files: [{ path, type, target }],
      dependencies: [...packages].sort(),
      registryDependencies: [...dependencies].sort(),
    })
  }
  for (const { slug, name } of [
    ...catalog,
    ...Object.entries(docs).map(([slug, name]) => ({ slug, name })),
  ])
    visit(
      "demo-" + slug,
      "src/features/system/examples/" + slug + ".tsx",
      "registry:block",
      name
    )
  for (const slug of [
    "account",
    "dashboard",
    "assistant",
    "preferences",
    "motion",
    "feedback",
    "save",
  ]) {
    visit(
      "demo-scenario-" + slug,
      "src/features/system/scenarios/" + slug + ".tsx",
      "registry:block",
      "Scenario: " + slug
    )
  }
  for (const block of patterns.blocks)
    visit(
      "demo-" + block.slug,
      "src/features/system/blocks/" + block.slug.slice(6) + ".tsx",
      "registry:block",
      block.name
    )
  // Direct installs of these two public primitives predate the shared
  // foundation examples. They no longer occur in the demo import graph.
  for (const name of ["surface", "typography-text"])
    visit(name, "src/components/ui/" + name + ".tsx", "registry:ui")
  // Legacy install names resolve the implementation without writing into @ui.
  for (const [name, target] of Object.entries({
    switch: "sml-switch",
    slider: "sml-slider",
    "lab-navigation": "sml-bottom-tab",
  })) {
    if (names.has(name) || !names.has(target))
      throw Error("Invalid alias: " + name)
    items.push({
      type: "registry:component",
      name,
      files: [],
      registryDependencies: [getRegistryItemUrl(target)],
    })
  }
  const ui = items.filter((item) => item.type === "registry:ui")
  const api = createPublicApi(
    ui.map((item) =>
      item.files![0].path.replace(/^src\//, "@/").replace(/\.tsx?$/, "")
    ),
    items.flatMap(
      (item) =>
        (item.meta?.usage as ReturnType<typeof exampleUsage> | undefined) ?? []
    )
  )
  for (const item of items) {
    if (item.type === "registry:block" && item.meta?.usage) {
      item.meta.api = (item.meta.usage as ReturnType<typeof exampleUsage>).map(
        api
      )
    }
  }
  return registrySchema.parse({
    name: "smlee",
    homepage: "https://smlee.info/components",
    items,
  }).items
}
