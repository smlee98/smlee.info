import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs/promises"
import { createServer } from "node:http"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../../../", import.meta.url))
const temp = await fs.realpath(os.tmpdir())
const reuse = process.argv.find((arg) => arg.startsWith("--reuse="))?.slice(8)
const fixture = reuse
  ? await fs.realpath(reuse)
  : await fs.mkdtemp(path.join(temp, "smlee-registry-smoke-"))
const marker = path.join(fixture, ".smlee-registry-smoke")
const lockHash = createHash("sha256")
  .update(await fs.readFile(path.join(root, "yarn.lock")))
  .digest("hex")
if (reuse) {
  assert.equal(path.dirname(fixture), temp)
  assert.match(path.basename(fixture), /^smlee-registry-smoke-[a-z0-9]+$/i)
  assert.equal(
    await fs.readFile(marker, "utf8"),
    lockHash,
    "Only a verified fixture with the same lockfile can be reused"
  )
  await fs.access(path.join(fixture, ".yarn", "install-state.gz"))
}
const mode = process.argv.includes("--dry-run") ? "dry-run" : "install"
const registry = path.join(root, "public", "r")
const read = async (p) => JSON.parse(await fs.readFile(p, "utf8"))
const publishedRegistry = await read(path.join(registry, "registry.json"))
const published = new URL(publishedRegistry.homepage).origin
const want = [
  ...publishedRegistry.items
    .map(({ name }) => name)
    .filter((name) => name.startsWith("demo-block-")),
  "demo-button",
  "demo-modal",
  "demo-tabs",
  "demo-date-picker",
  "demo-date-range-picker",
  "demo-time-field",
  "demo-input-otp",
  "demo-checkbox",
  "demo-agent-progress",
  "demo-scenario-assistant",
  "demo-chat-attachment",
  "demo-chat-conversation",
  "demo-chat-list-view",
  "demo-chat-message",
  "demo-chat-message-actions",
  "demo-chat-source",
  "demo-chat-tool",
  "demo-chat-loader",
  "demo-approval-card",
  "demo-chain-of-thought",
  "demo-code-block",
  "demo-loader",
  "demo-markdown",
  "demo-model-selector",
  "demo-prompt-input",
  "demo-prompt-suggestion",
  "demo-reasoning",
  "demo-text-shimmer",
  "demo-app-layout",
  "demo-range-calendar",
  "demo-emoji-picker",
  "demo-number-field",
  "demo-number-stepper",
  "demo-scenario-motion",
  "demo-scenario-feedback",
  "demo-carousel",
  "demo-agenda",
  "demo-bottom-tab",
  "demo-check-result",
  "demo-flip-card",
  "demo-text-typing",
  "demo-text-reveal",
  "demo-streaming-text",
  "demo-scroll-header",
  "demo-scroll-reveal",
  "demo-marquee",
]
const all = process.argv.includes("--all")
const standalone = all
  ? publishedRegistry.items
      .filter(
        ({ type }) => type === "registry:component" || type === "registry:lib"
      )
      .map(({ name }) => name)
  : []
if (all) {
  const demos = publishedRegistry.items
    .map(({ name }) => name)
    .filter((name) => name.startsWith("demo-"))
  for (const demo of demos) if (!want.includes(demo)) want.push(demo)
  assert.equal(want.length, demos.length)
}
console.log(
  "Checking",
  want.length,
  "examples and",
  standalone.length,
  "standalone entries"
)
// These original entry points must still install without a demo importing them.
const aliases = [
  "switch",
  "slider",
  "lab-navigation",
  "surface",
  "typography-text",
]
const entries = [...new Set([...want, ...standalone, ...aliases])]
// A full install alone can pass because an unrelated demo happens to pull in
// a missing dependency. Check each installed import against its own manifest.
async function checkInstalledImports(require) {
  const ts = require("typescript")
  const paths = new Map()
  for (const item of publishedRegistry.items) {
    for (const { target } of item.files ?? []) {
      const name = target
        .replace(/^@ui\//, "@components/ui/")
        .replace(/^@/, "@/")
      assert.match(name, /^@\/(?:components|lib|hooks)\/[\w/-]+\.tsx?$/)
      const id = name.replace(/\.tsx?$/, "")
      assert.ok(!paths.has(id), "Conflicting install target " + id)
      paths.set(id, { name, item })
    }
  }
  for (const { item, name } of paths.values()) {
    const file = path.join(fixture, "src", name.slice(2))
    const source = await fs.readFile(file, "utf8")
    const dependencies = new Set(item.registryDependencies ?? [])
    for (const { fileName: from } of ts.preProcessFile(source, true, true)
      .importedFiles) {
      if (from === "@/lib/utils") continue
      const error =
        item.name + " imports " + from + " without its own dependency"
      if (from.startsWith("@/") || from.startsWith(".")) {
        const specifier = from.startsWith(".")
          ? path.posix.join(path.posix.dirname(name), from)
          : from
        const target = paths.get(specifier)?.item
        assert.ok(target, error)
        if (target !== item)
          assert.ok(
            dependencies.has(published + "/r/" + target.name + ".json"),
            error
          )
      } else {
        const pkg = from
          .split("/")
          .slice(0, from.startsWith("@") ? 2 : 1)
          .join("/")
        if (!["react", "react-dom", "next"].includes(pkg))
          assert.ok(item.dependencies?.includes(pkg), error)
      }
    }
  }
  console.log("Verified declared imports of", paths.size, "installed files")
}

const requests = []
const errors = []
const server = createServer(async (req, res) => {
  const slug = req.url?.match(/^\/r\/([a-z0-9-]+)\.json$/)?.[1]
  if (!slug) {
    res.writeHead(404).end()
    return
  }
  try {
    const item = await read(path.join(registry, slug + ".json"))
    item.registryDependencies = item.registryDependencies?.map((value) =>
      value.startsWith(published + "/r/")
        ? origin + value.slice(published.length)
        : value
    )
    if (
      item.registryDependencies?.some(
        (value) => !value.startsWith(origin + "/r/")
      )
    )
      errors.push("Nonlocal dependency: " + slug)
    requests.push(slug)
    res
      .writeHead(200, { "Content-Type": "application/json" })
      .end(JSON.stringify(item))
  } catch {
    errors.push("Missing local item: " + slug)
    res.writeHead(404).end()
  }
})
await new Promise((resolve, reject) =>
  server.listen(0, "127.0.0.1", resolve).once("error", reject)
)
const origin = "http://127.0.0.1:" + server.address().port
const put = async (name, contents) => {
  const dest = path.join(fixture, name)
  await fs.mkdir(path.dirname(dest), { recursive: true })
  await fs.writeFile(
    dest,
    typeof contents === "string" ? contents : JSON.stringify(contents, null, 2)
  )
}
// A consumer owns the shadcn palette, not the registry. Use a deliberately
// different primary to catch hard-coded gallery tokens and dark-mode regressions.
const colors = {
  background: ["#fff", "#09090b"],
  foreground: ["#18181b", "#fafafa"],
  card: ["#fff", "#18181b"],
  "card-foreground": ["#18181b", "#fafafa"],
  popover: ["#fff", "#18181b"],
  "popover-foreground": ["#18181b", "#fafafa"],
  primary: ["#6d28d9", "#c4b5fd"],
  "primary-foreground": ["#fff", "#1e1b4b"],
  secondary: ["#f4f4f5", "#27272a"],
  "secondary-foreground": ["#18181b", "#fafafa"],
  muted: ["#f4f4f5", "#27272a"],
  "muted-foreground": ["#52525b", "#a1a1aa"],
  accent: ["#f4f4f5", "#27272a"],
  "accent-foreground": ["#18181b", "#fafafa"],
  destructive: ["#b91c1c", "#f87171"],
  border: ["#e4e4e7", "#3f3f46"],
  input: ["#d4d4d8", "#52525b"],
  ring: ["#7c3aed", "#a78bfa"],
  sidebar: ["#fafafa", "#18181b"],
  "sidebar-foreground": ["#18181b", "#fafafa"],
  "sidebar-accent": ["#f4f4f5", "#27272a"],
  "sidebar-accent-foreground": ["#18181b", "#fafafa"],
  "sidebar-border": ["#e4e4e7", "#3f3f46"],
  "sidebar-ring": ["#7c3aed", "#a78bfa"],
}
const vars = (theme) =>
  Object.entries(colors)
    .map(([key, pair]) => `--${key}: ${pair[theme]};`)
    .join("\n")
const hostCSS = `@import "tailwindcss";
@import "tw-animate-css";
@custom-variant dark (&:is(.dark *));
@theme inline {
  ${Object.keys(colors)
    .map((key) => `--color-${key}: var(--${key});`)
    .join("\n")}
}
:root { --radius: 0.625rem; ${vars(0)} }
.dark { ${vars(1)} }
@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground; }
}
`
const env = {
  ...process.env,
  npm_config_user_agent: "yarn/4.12.0",
  YARN_ENABLE_NETWORK: "0",
  YARN_ENABLE_SCRIPTS: "0",
  YARN_ENABLE_IMMUTABLE_INSTALLS: "0",
  COREPACK_ENABLE_NETWORK: "0",
  CI: "1",
}
const run = (file, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(file, args, {
      windowsHide: true,
      cwd: fixture,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    })
    child.stdout.on("data", (text) => process.stdout.write(text))
    child.stderr.on("data", (text) => process.stderr.write(text))
    child.on("error", reject)
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(file + " exited " + code))
    )
  })
try {
  console.log("Isolated consumer:", fixture, mode)
  const pkg = await read(path.join(root, "package.json"))
  // Keep the original Yarn lock and declared versions for offline, real package resolution. Omit scripts/workspaces.
  await put("package.json", {
    name: pkg.name,
    version: pkg.version,
    private: true,
    packageManager: pkg.packageManager,
    dependencies: pkg.dependencies,
    devDependencies: pkg.devDependencies,
    resolutions: pkg.resolutions,
  })
  await fs.copyFile(
    path.join(root, "yarn.lock"),
    path.join(fixture, "yarn.lock")
  )
  await fs.copyFile(
    path.join(root, ".yarnrc.yml"),
    path.join(fixture, ".yarnrc.yml")
  )
  const config = await read(path.join(root, "components.json"))
  config.registries = { "@local": { url: origin + "/r/{name}.json" } }
  await put("components.json", config)
  await put("src/styles/globals.css", hostCSS)
  await put(
    "src/app/layout.tsx",
    'import type {ReactNode} from "react"; import "../styles/globals.css"; export default function Layout({children}:{children:ReactNode}){return <html lang="ko"><body>{children}</body></html>}\n'
  )
  await put(
    "src/app/page.tsx",
    want
      .map(
        (name, i) =>
          "import D" +
          i +
          ' from "@/components/examples/' +
          name.slice(5) +
          '";'
      )
      .join("\n") +
      "\nexport default function Page(){ return <main><D0/><D1/><D2/></main> }\n"
  )
  await put(
    "src/lib/utils.ts",
    'import {clsx,type ClassValue} from "clsx"; import {twMerge} from "tailwind-merge"; export function cn(...inputs:ClassValue[]){return twMerge(clsx(inputs))}\n'
  )
  await put("tsconfig.json", {
    compilerOptions: {
      target: "ES2022",
      lib: ["DOM", "DOM.Iterable", "ESNext"],
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "preserve",
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      noEmit: true,
      paths: { "@/*": ["./src/*"] },
    },
    include: ["src/**/*.ts", "src/**/*.tsx"],
  })
  const cli = await read(
    path.join(root, "node_modules", "shadcn", "package.json")
  )
  const shadcn = path.resolve(
    root,
    "node_modules",
    "shadcn",
    typeof cli.bin === "string" ? cli.bin : cli.bin.shadcn
  )
  // Even an explicit overwrite of the registry must leave the host's UI alone.
  const hostControls = new Map()
  for (const name of ["switch", "slider"]) {
    const file = "src/components/ui/" + name + ".tsx"
    const existing = path.join(fixture, file)
    if (!reuse)
      await put(
        file,
        "export const hostControl = " + JSON.stringify(name) + "\n"
      )
    hostControls.set(existing, await fs.readFile(existing, "utf8"))
  }
  await run(process.execPath, [
    shadcn,
    "add",
    ...entries.map((name) => origin + "/r/" + name + ".json"),
    "--cwd",
    fixture,
    "--yes",
    "--overwrite",
    ...(mode === "dry-run" ? ["--dry-run"] : []),
  ])
  assert.deepEqual(errors, [])
  for (const [file, source] of hostControls) {
    assert.equal(await fs.readFile(file, "utf8"), source, file + " overwritten")
  }
  for (const name of [
    ...entries,
    "button",
    "dialog",
    "tabs",
    "date-time-value",
    "calendar",
    "popover",
    "select",
    "studio-motion",
    "lab-core-style",
    "lab-feedback-style",
    "lab-motion-style",
    "chat-content",
    "chat-format",
    "chat-input",
    "use-assistant-stream",
    "lab-navigation",
    "sml-bottom-tab",
    "sml-switch",
    "sml-slider",
    ...(all ? ["sml-skeleton", "skeleton"] : []),
    "lab-text",
    "lab-motion",
  ])
    assert.ok(requests.includes(name), name + " missing request")
  if (mode === "install") {
    const yarn =
      process.env.YARN_JS ||
      path.join(
        path.dirname(process.execPath),
        "node_modules",
        "corepack",
        "dist",
        "yarn.js"
      )
    if (!reuse) {
      await run(process.execPath, [yarn, "install", "--immutable"])
      await fs.writeFile(marker, lockHash)
    }
    for (const name of want) {
      const file = path.join(
        fixture,
        "src",
        "components",
        "examples",
        name.slice(5) + ".tsx"
      )
      const tsx = await fs.readFile(file, "utf8")
      // A route can re-export a shared interaction as its installed default.
      assert.match(tsx, /export (?:default |\{[^}]*\bdefault\b)/)
      const declared = await read(path.join(registry, name + ".json"))
      const implementation = declared.meta?.implementation
      if (implementation) {
        const dependency = await read(
          path.join(registry, implementation + ".json")
        )
        assert.ok(dependency.files[0].target.startsWith("@components/sml/"))
        const installed = await fs.readFile(
          path.join(fixture, "src", dependency.files[0].target.slice(1)),
          "utf8"
        )
        assert.ok(installed.trim().length > 0, implementation)
      }
      // Standalone link and contents examples need no component imports.
      const source = await read(path.join(registry, name + ".json"))
      if (source.files[0].content.includes("@/components/ui/"))
        assert.match(tsx, /@\/components\/ui\//)
      if (source.files[0].content.includes("@/components/sml/"))
        assert.match(tsx, /@\/components\/sml\//)
    }
    const css = await fs.readFile(
      path.join(fixture, "src/styles/globals.css"),
      "utf8"
    )
    assert.match(css, /data-slot=.?dialog-content/)
    assert.match(css, /keyframes/)
    const require = createRequire(path.join(fixture, "package.json"))
    if (all) await checkInstalledImports(require)
    const postcss = require("postcss")
    const tailwind = require("@tailwindcss/postcss")
    const compiled = await postcss([tailwind({ base: fixture })]).process(css, {
      from: path.join(fixture, "src/styles/globals.css"),
    })
    assert.match(compiled.css, /--primary:\s*#6d28d9/i)
    assert.match(compiled.css, /\.dark\s*\{[^}]*--primary:\s*#c4b5fd/i)
    assert.match(
      compiled.css,
      /\.bg-card\s*\{\s*background-color:\s*var\(--card\)/
    )
    assert.match(compiled.css, /@keyframes ui-dialog-in/)
    assert.match(compiled.css, /@keyframes lab-dot/)
    assert.match(compiled.css, /@keyframes lab-check-envelope/)
    assert.match(compiled.css, /stroke-dasharray:\s*var\(--draw-length\)/)
    assert.match(compiled.css, /--trailing:\s*var\(--tab-trail,\s*440ms\)/)
    assert.match(compiled.css, /\.lab-button/)
    if (all) {
      assert.match(compiled.css, /\.studio-block\s*\{/)
      assert.match(compiled.css, /\.studio-block-padded\s*\{/)
      assert.match(compiled.css, /\.studio-block-icon\s*\{/)
      const outlines = new Map()
      compiled.root.walkRules((rule) => {
        const selector = rule.selector
        if (!selector.includes("[data-bottom-target]")) return
        const state = !selector.includes(":focus-visible")
          ? "selected"
          : selector.includes("aria-current")
            ? "selected-focus"
            : "focus"
        rule.walkDecls("outline", (decl) => {
          outlines.set(state, decl.value)
        })
      })
      assert.equal(outlines.get("selected"), "2px solid Highlight")
      assert.equal(outlines.get("selected-focus"), "4px double ButtonText")
      assert.equal(outlines.get("focus"), "2px dashed ButtonText")

      // An installer can combine media queries before the base declarations.
      // Check the installed CSS, not just the stylesheet in the registry.
      const resets = new Map([
        ["dialog-content", "animation"],
        ["accordion-content", "animation"],
        ["tabs-indicator", "transition"],
        ["switch-thumb", "transition"],
        ["carousel-dots", "transition"],
        ["context-menu-item", "transition"],
      ])
      compiled.root.walkAtRules("media", (media) => {
        if (!/prefers-reduced-motion:\s*reduce\b/.test(media.params)) return
        media.walkRules((rule) => {
          for (const [slot, property] of resets) {
            if (!rule.selector.includes(slot)) continue
            rule.walkDecls(property, (decl) => {
              if (decl.important && decl.value === "none") resets.delete(slot)
            })
          }
        })
      })
      assert.deepEqual([...resets.keys()], [], "missing reduced-motion resets")
    }
    assert.match(compiled.css, /animation:\s*ui-dialog-in/)
    assert.match(compiled.css, /data-slot=.?tabs-indicator/)
    await put("smoke-output.css", compiled.css)
    await run(process.execPath, [
      path.join(root, "node_modules", "typescript", "bin", "tsc"),
      "--project",
      path.join(fixture, "tsconfig.json"),
      "--noEmit",
    ])
    console.log(
      "PASS isolated add, generated CSS/imports, and consumer typecheck"
    )
  } else
    console.log(
      "PASS isolated registry resolution and proposed paths (dry-run only)"
    )
} finally {
  await new Promise((resolve) => server.close(resolve))
}
