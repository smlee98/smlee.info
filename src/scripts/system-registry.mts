import { existsSync, readdirSync, readFileSync } from "node:fs"
import { posix as path } from "node:path"
import type { Registry } from "shadcn/schema"
import ts from "typescript"

type Item = Registry["items"][number]
type File = NonNullable<Item["files"]>[number]
type Entry = {
  slug: string
  kind: string
  owner: string
  title: string
  summary: string
  path: string
  group: string
  examples: string[]
}

const root = "src/features/smlee"
const generated = "src/registry/transformed/smlee"
const docs = "https://smlee.info"
const catalog = <T,>(name: string): T =>
  JSON.parse(readFileSync(root + "/catalog/" + name + ".json", "utf8")) as T
const entries = catalog<Entry[]>("entries")
const aliases = catalog<Record<string, string>>("aliases")
const library =
  catalog<
    { name: string; path: string; type: "registry:ui" | "registry:hook" }[]
  >("library")
const units = entries.filter((entry) =>
  ["component", "block"].includes(entry.kind)
)
const bySlug = new Map(entries.map((entry) => [entry.slug, entry]))
const url = (name: string) => docs + "/r/" + name + ".json"
const target = (source: string) => source.replace(/^src\//, "@")
const file = (source: string): File => ({
  path: source,
  type: "registry:file",
  target: target(source),
})
const dependencies = (names: Set<string>) => [...names].sort().map(url)
const installation =
  "Wanted Sans를 준비하고 @/features/smlee/foundations/base.css를 불러오세요. data-smlee가 있는 영역에서 사용해요."

function imports(source: string) {
  const text = readFileSync(source, "utf8")
  return ts
    .preProcessFile(text, true, true)
    .importedFiles.map((i) => i.fileName)
}

function packageName(id: string) {
  return id
    .split("/")
    .slice(0, id.startsWith("@") ? 2 : 1)
    .join("/")
}

function protectedItems(): Item[] {
  const files = new Map(
    library.map((item) => [item.path.replace(/\.tsx?$/, ""), item.name])
  )
  return library.map((item) => {
    const packages = new Set<string>()
    const refs = new Set<string>()
    for (const id of imports(item.path)) {
      if (id === "react" || id === "@/lib/utils") continue
      if (id.startsWith("@/")) {
        const dependency = files.get("src/" + id.slice(2))
        if (!dependency) throw Error("Missing library module " + id)
        refs.add(dependency)
      } else {
        packages.add(packageName(id))
      }
    }
    return {
      name: item.name,
      type: item.type,
      title: item.name,
      files: [{ ...file(item.path), type: item.type }],
      dependencies: [...packages].sort(),
      registryDependencies: dependencies(refs),
      description: "기존 라이브러리에서 제공하는 " + item.name + " 항목이에요.",
    }
  })
}

export function demoWrappers() {
  return entries.map((entry) => {
    const source = generated + "/demo-" + entry.slug + ".tsx"
    const text = [
      '"use client"',
      'import type { ComponentType } from "react"',
      'import { ReduceMotion } from "@/features/smlee/primitives"',
      'import Example from "@/features/smlee/examples/' + entry.owner + '"',
      'import "@/features/smlee/foundations/base.css"',
      "",
      "const Sample: ComponentType<{sample: string}> = Example",
      'type Appearance = { mode?: "light" | "dark"; accent?: "blue" | "ocean" | "indigo"; motion?: "full" | "reduce" }',
      "export default function Demo({mode,accent,motion}: Appearance = {}) {",
      '  return <ReduceMotion.Provider value={motion === "reduce"}><div data-smlee data-mode={mode} data-accent={accent} data-motion={motion} style={{ containerType: "inline-size" }}><Sample sample="' +
        entry.slug +
        '" /></div></ReduceMotion.Provider>',
      "}",
      "",
    ].join("\n")
    return {
      source,
      text,
      target: "@features/smlee/demos/" + entry.slug + ".tsx",
    }
  })
}

function collect(
  source: string,
  attached: Set<string>,
  refs: Set<string>,
  packages: Set<string>
) {
  if (attached.has(source)) return
  if (!source.startsWith(root + "/") || !existsSync(source))
    throw Error("Missing source " + source)
  attached.add(source)
  if (source.endsWith(".css")) return
  for (const id of imports(source)) {
    if (id === "react" || id === "@/lib/utils") continue
    if (id === "@/features/smlee/primitives") {
      refs.add("smlee-primitives")
      continue
    }
    if (id.startsWith("@/features/smlee/")) {
      const [section, slug] = id.slice(17).split("/")
      if (section === "components" && slug === "sidebar") {
        refs.add("smlee-base-sidebar")
      } else if (section === "primitives" && slug) {
        refs.add("smlee-base-" + slug)
      } else if (section === "components" || section === "blocks") {
        if (
          !units.some(
            (entry) => entry.slug === slug && entry.kind + "s" === section
          )
        )
          throw Error("Missing module " + id)
        refs.add("smlee-" + slug)
      } else if (section === "screens" && slug) {
        collect(root + "/screens/" + slug + ".tsx", attached, refs, packages)
      } else throw Error("Private path " + id)
    } else if (id.startsWith(".")) {
      const relative = path.resolve("/", path.dirname(source), id).slice(1)
      const next = [relative, relative + ".ts", relative + ".tsx"].find((p) =>
        existsSync(p)
      )
      if (!next) throw Error("Missing relative import " + source + " -> " + id)
      collect(next, attached, refs, packages)
    } else if (id.startsWith("@/")) throw Error("Outside import " + id)
    else packages.add(packageName(id))
  }
}

function primitiveItems(): Item[] {
  return readdirSync(root + "/primitives")
    .filter((filename) => filename.endsWith(".tsx"))
    .sort()
    .map((filename) => {
      const slug = filename.slice(0, -4)
      const attached = new Set<string>()
      const refs = new Set(["smlee-tokens"])
      const packages = new Set<string>()
      collect(root + "/primitives/" + filename, attached, refs, packages)
      return {
        name: slug === "index" ? "smlee-primitives" : "smlee-base-" + slug,
        type: "registry:lib",
        title: slug === "index" ? "SMLEE 공통 동작" : "SMLEE " + slug,
        description:
          slug === "index"
            ? "키보드, 포인터와 알림을 관리해요."
            : "shadcn/ui를 바탕으로 만든 공통 요소예요.",
        files: [...attached].map(file),
        dependencies: [...packages].sort(),
        registryDependencies: dependencies(refs),
      }
    })
}

function authored(
  entry: Entry,
  demo?: ReturnType<typeof demoWrappers>[number]
): Item {
  const attached = new Set<string>(),
    refs = new Set(["smlee-tokens"]),
    packages = new Set<string>()
  const folder = root + "/" + entry.kind + "s/" + entry.slug + "/"
  if (demo) {
    refs.add("smlee-primitives")
    collect(
      root + "/examples/" + entry.owner + ".tsx",
      attached,
      refs,
      packages
    )
  } else {
    const main = entry.kind === "component" ? "source.tsx" : "view.tsx"
    for (const name of [main, "props.ts", "index.ts", "style.css"])
      collect(folder + name, attached, refs, packages)
  }
  const files = [...attached].map(file)
  if (demo) files.unshift({ ...file(demo.source), target: demo.target })
  return {
    name: (demo ? "demo-" : "smlee-") + entry.slug,
    type:
      demo || entry.kind === "block" ? "registry:block" : "registry:component",
    title: entry.title,
    description: entry.summary,
    docs: docs + entry.path,
    categories: [entry.group],
    dependencies: [...packages].sort(),
    registryDependencies: dependencies(refs),
    files,
    meta: {
      owner: entry.owner,
      sample: entry.slug,
      installation,
      ...(!demo && {
        exportName: readFileSync(folder + "index.ts", "utf8").match(
          /export\s*\{\s*(\w+)/
        )?.[1],
      }),
    },
  }
}

export function validateRegistry(items: Item[]) {
  const names = new Map(items.map((item) => [item.name, item]))
  if (names.size !== items.length) throw Error("Duplicate registry item")
  const complete = new Set<string>(),
    files = new Map<string, string>()
  function visit(name: string, ancestors: string[]) {
    if (complete.has(name)) return
    if (ancestors.includes(name))
      throw Error("Dependency cycle " + [...ancestors, name].join(" -> "))
    const item = names.get(name)
    if (!item) throw Error("Missing item " + name)
    for (const file of item.files ?? []) {
      const target = file.target
      if (!target) continue
      const previous = files.get(target)
      if (previous && previous !== file.path)
        throw Error("Target conflict " + target)
      files.set(target, file.path)
    }
    for (const dep of item.registryDependencies ?? []) {
      const match = dep.match(/^https:\/\/smlee\.info\/r\/([^/]+)\.json$/)
      if (!match) throw Error("Invalid dependency " + dep)
      visit(match[1], [...ancestors, name])
    }
    complete.add(name)
  }
  for (const item of items) visit(item.name, [])
}

export function systemRegistry(): Item[] {
  if (
    bySlug.size !== entries.length ||
    new Set(entries.map((entry) => entry.path)).size !== entries.length
  )
    throw Error("Duplicate catalog entry")
  for (const entry of entries) {
    const owner = bySlug.get(entry.owner)
    if (
      !owner ||
      (entry.owner !== entry.slug && !owner.examples.includes(entry.slug))
    )
      throw Error("Invalid owner " + entry.slug)
    for (const example of entry.examples)
      if (bySlug.get(example)?.owner !== entry.slug)
        throw Error("Invalid sample " + example)
  }
  const wrappers = demoWrappers()
  const items: Item[] = [
    ...protectedItems(),
    {
      name: "smlee-tokens",
      type: "registry:style",
      title: "SMLEE 디자인 기준",
      description: installation,
      files: ["base.css", "tokens.css"].map((name) =>
        file(root + "/foundations/" + name)
      ),
    },
    ...primitiveItems(),
    {
      name: "smlee-base-sidebar",
      type: "registry:component",
      title: "SMLEE 사이드바",
      files: [file(root + "/components/sidebar.tsx")],
      registryDependencies: [url("smlee-tokens")],
    },
    ...units.map((entry) => authored(entry)),
    ...entries.map((entry, index) => authored(entry, wrappers[index])),
  ]
  const byName = new Map(items.map((item) => [item.name, item]))
  for (const [name, alias] of Object.entries(aliases)) {
    const target = byName.get(alias)
    if (
      !target ||
      target.type === "registry:base" ||
      target.type === "registry:font"
    )
      throw Error("Invalid alias " + name)
    items.push({
      name,
      type: target.type,
      title: target.title,
      description: target.description,
      docs: target.docs,
      registryDependencies: [url(alias)],
      meta: { replacement: alias },
    })
  }
  validateRegistry(items)
  return items
}
