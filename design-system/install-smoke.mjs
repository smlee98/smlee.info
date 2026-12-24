import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs/promises"
import { createServer } from "node:http"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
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
if (process.argv.includes("--all")) {
  const demos = publishedRegistry.items
    .map(({ name }) => name)
    .filter((name) => name.startsWith("demo-"))
  for (const demo of demos) if (!want.includes(demo)) want.push(demo)
  assert.equal(want.length, demos.length)
}
console.log("Checking", want.length, "examples")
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
  await put(
    "src/styles/globals.css",
    '@import "tailwindcss";\n@theme inline { --color-background: white; --color-foreground: black; --color-ring:#236ceb; }\n'
  )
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
  await run(process.execPath, [
    shadcn,
    "add",
    ...want.map((name) => origin + "/r/" + name + ".json"),
    "--cwd",
    fixture,
    "--yes",
    "--overwrite",
    ...(mode === "dry-run" ? ["--dry-run"] : []),
  ])
  assert.deepEqual(errors, [])
  for (const name of [
    ...want,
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
      assert.match(tsx, /export default function Example/)
      // Standalone link and contents examples need no component imports.
      const source = await read(path.join(registry, name + ".json"))
      if (source.files[0].content.includes("@/components/ui/"))
        assert.match(tsx, /@\/components\/ui\//)
    }
    const css = await fs.readFile(
      path.join(fixture, "src/styles/globals.css"),
      "utf8"
    )
    assert.match(css, /data-slot=.?dialog-content/)
    assert.match(css, /keyframes/)
    const require = createRequire(path.join(fixture, "package.json"))
    const postcss = require("postcss")
    const tailwind = require("@tailwindcss/postcss")
    const compiled = await postcss([tailwind({ base: fixture })]).process(css, {
      from: path.join(fixture, "src/styles/globals.css"),
    })
    assert.match(compiled.css, /@keyframes ui-dialog-in/)
    assert.match(compiled.css, /@keyframes lab-dot/)
    assert.match(compiled.css, /@keyframes lab-check-envelope/)
    assert.match(compiled.css, /stroke-dasharray:\s*var\(--draw-length\)/)
    assert.match(compiled.css, /--trailing:\s*var\(--tab-trail,\s*440ms\)/)
    assert.match(compiled.css, /\.lab-button/)
    if (process.argv.includes("--all")) {
      assert.match(compiled.css, /\.studio-block\s*\{/)
      assert.match(compiled.css, /\.studio-block-padded\s*\{/)
      assert.match(compiled.css, /\.studio-block-icon\s*\{/)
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
