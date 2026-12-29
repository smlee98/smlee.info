import fs from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import { setTimeout as pause } from "node:timers/promises"

const require = createRequire(
  new URL("../../apps/brand-film/package.json", import.meta.url)
)
const { chromium } = require("playwright-core")
const host = "https://heroui.com"
const output = path.resolve(".omx/hero/survey")
await fs.mkdir(output, { recursive: true })

async function report() {
  const rows = JSON.parse(
    await fs.readFile(path.join(output, "catalog.json"), "utf8")
  )
  const counts = {
    Free: { catalog: 0, light: 0, dark: 0, both: 0 },
    Pro: { catalog: 0, light: 0, dark: 0, both: 0 },
  }
  const gaps = []
  for (const { slug, tier } of rows) {
    const count = counts[tier]
    count.catalog++
    const file = path.join(output, tier.toLowerCase() + "-" + slug + ".json")
    let capture
    try {
      capture = JSON.parse(await fs.readFile(file, "utf8"))
    } catch (error) {
      gaps.push({ slug, tier, reason: String(error.code ?? error.name) })
      continue
    }
    const hasLight = !!capture.light?.screenshot
    const hasDark = !!capture.dark?.screenshot
    if (hasLight) count.light++
    if (hasDark) count.dark++
    if (hasLight && hasDark) count.both++
    else
      gaps.push({
        slug,
        tier,
        light: hasLight,
        dark: hasDark,
        reason: capture.error ?? capture.light?.error ?? capture.dark?.error,
      })
  }
  console.table(counts)
  if (gaps.length) console.table(gaps)
}

if (process.argv.includes("--report")) {
  await report()
  process.exit(0)
}
const standardEdge =
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const browser = await chromium.launch({
  executablePath:
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ??
    (process.platform === "win32" ? standardEdge : undefined),
})
const site = await browser.newContext({
  viewport: { width: 1440, height: 940 },
  colorScheme: "light",
  acceptDownloads: false,
  permissions: [],
  serviceWorkers: "block",
})
await site.route("**/*", (route) => {
  const { hostname } = new URL(route.request().url())
  if (
    hostname === "agent.heroui.pro" ||
    !["GET", "HEAD", "OPTIONS"].includes(route.request().method())
  )
    return route.abort()
  return route.continue()
})
async function publicCatalog(page) {
  const response = await page.goto(host + "/en/docs/react/components", {
    waitUntil: "domcontentloaded",
    timeout: 25000,
  })
  if (!response?.ok())
    throw new Error("Public catalog unavailable: " + response?.status())
  const links = await page
    .locator('a[href*="/docs/react/components/"]')
    .evaluateAll((elements) =>
      elements.map((a) => [a.innerText.trim().split("\n")[0], a.href])
    )
  const entries = Object.fromEntries(
    links.flatMap(([title, href]) => {
      const url = new URL(href)
      const slug = url.pathname.split("/").at(-1)
      return title &&
        slug &&
        ["heroui.com", "heroui.pro"].includes(url.hostname)
        ? [
            [
              slug,
              {
                title,
                slug,
                tier: url.hostname === "heroui.pro" ? "Pro" : "Free",
                url: url.origin + url.pathname,
              },
            ],
          ]
        : []
    })
  )
  return Object.values(entries)
}

function styles(root) {
  const selector =
    "[data-slot],button,input,select,textarea,[role],meter,progress,canvas,table"
  const nodes = root.matches(selector)
    ? [root, ...root.querySelectorAll(selector)]
    : [...root.querySelectorAll(selector)]
  nodes.unshift(root)
  return nodes
    .filter(
      (el) =>
        el.getBoundingClientRect().width > 0 &&
        el.getBoundingClientRect().height > 0 &&
        !el.closest('[aria-hidden="true"]')
    )
    .slice(0, 28)
    .map((node) => {
      const s = getComputedStyle(node)
      const rect = node.getBoundingClientRect()
      return {
        tag: node.localName,
        slot: node.getAttribute("data-slot"),
        role: node.getAttribute("role"),
        size: [rect.width, rect.height].map((x) => Math.round(x * 10) / 10),
        padding: s.padding,
        gap: s.gap,
        font: [s.fontSize, s.fontWeight, s.lineHeight].join("/"),
        radius: s.borderRadius,
        color: s.color,
        bg: s.backgroundColor,
        border: [s.borderWidth, s.borderColor].join(" "),
        shadow: s.boxShadow,
        transition: s.transition,
        animation: s.animationName === "none" ? null : s.animation,
        transformOrigin: s.transformOrigin,
      }
    })
}
async function sample(page, row, theme) {
  await page.emulateMedia({
    colorScheme: theme,
    reducedMotion: "no-preference",
  })
  const doc = page.locator(".prose").first()
  const demo = doc.locator(".demo-frame").first()
  const target =
    row.tier === "Free"
      ? demo.locator(".docs-demo-stage__demo, .preview").first()
      : demo.locator('iframe[src*="/docs/react/demos/"]').first()
  await target.waitFor({ state: "visible", timeout: 4400 })
  await target.scrollIntoViewIfNeeded()
  if (row.tier === "Pro") {
    await page.waitForFunction(
      ([selector, t]) =>
        [...document.querySelectorAll(selector)].some(
          (el) => new URL(el.src).searchParams.get("theme") === t
        ),
      [".prose .demo-frame iframe", theme],
      { timeout: 2500 }
    )
  } else {
    await page.waitForFunction(
      (t) =>
        document.documentElement.classList.contains("dark") === (t === "dark"),
      theme,
      { timeout: 2500 }
    )
  }
  await pause(370)
  let details
  if (row.tier === "Pro") {
    const frame = target.contentFrame()
    const body = frame.locator("body")
    await body.waitFor({ state: "visible", timeout: 3000 })
    if (row.slug.endsWith("-chart")) {
      // A chart card can appear before its client SVG mounts.
      await frame
        .locator("svg.recharts-surface")
        .first()
        .waitFor({ state: "visible", timeout: 4500 })
      await pause(950)
    }
    if (
      /(access denied|sign in to view|sign in to preview|unlock this component|verify you are human|application error|404 this page|not found)/i.test(
        (await body.innerText({ timeout: 2000 })).slice(0, 150)
      )
    ) {
      throw new Error("Public preview is gated or unavailable")
    }
    details = await body.evaluate(styles)
  } else {
    const stage = target.locator(".docs-demo-stage__demo").first()
    details = await ((await stage.count()) ? stage : target).evaluate(styles)
  }
  if (!details?.length) throw new Error("No rendered sample")
  const shot = row.tier.toLowerCase() + "-" + row.slug + "-" + theme + ".jpg"
  await target.screenshot({
    path: path.join(output, shot),
    quality: 82,
    timeout: 3500,
  })
  return { screenshot: shot, details }
}

try {
  const index = await site.newPage()
  const rows = await publicCatalog(index)
  await index.close()
  const filter = process.argv.slice(2).filter((arg) => !arg.startsWith("--"))
  const pending = rows.filter(
    ({ slug, tier }) =>
      !filter.length ||
      filter.includes(slug) ||
      filter.includes(tier.toLowerCase())
  )
  console.log("Public catalog", rows.length, "selected", pending.length)
  await fs.writeFile(
    path.join(output, "catalog.json"),
    JSON.stringify(rows, null, 2)
  )
  const limiter = { slowedUntil: 0 }
  await Promise.all(
    Array.from({ length: 2 }, async (_, worker) => {
      const page = await site.newPage()
      await pause(worker * 650)
      let row
      while ((row = pending.shift())) {
        const out = path.join(
          output,
          row.tier.toLowerCase() + "-" + row.slug + ".json"
        )
        const result = { ...row }
        if (!process.argv.includes("--refresh")) {
          try {
            const cached = JSON.parse(await fs.readFile(out, "utf8"))
            if (cached.light?.screenshot && cached.dark?.screenshot) continue
            if (cached.light?.screenshot) result.light = cached.light
            if (cached.dark?.screenshot) result.dark = cached.dark
          } catch {
            /* no successful capture yet */
          }
        }
        try {
          const navigate = async (theme) => {
            await pause(Math.max(0, limiter.slowedUntil - Date.now()))
            await page.emulateMedia({ colorScheme: theme })
            const response = await page.goto(row.url, {
              waitUntil: "domcontentloaded",
              timeout: 18000,
            })
            result.http = response?.status()
            if (result.http === 429 || result.http === 503)
              limiter.slowedUntil = Date.now() + 20000
            if (!response?.ok()) throw new Error("HTTP " + result.http)
            await pause(520)
          }
          let visited = false
          for (const theme of ["light", "dark"]) {
            if (result[theme]?.screenshot) continue
            try {
              // The Pro preview iframe binds the theme on page load.
              if (!visited || row.tier === "Pro") await navigate(theme)
              visited = true
              try {
                result[theme] = await sample(page, row, theme)
              } catch (error) {
                if (!String(error.message).includes("not attached")) throw error
                await pause(350)
                result[theme] = await sample(page, row, theme)
              }
            } catch (error) {
              result[theme] = { error: String(error.message).split("\n")[0] }
            }
          }
        } catch (error) {
          result.error = String(error.message).split("\n")[0]
        }
        await fs.writeFile(out, JSON.stringify(result, null, 2))
        console.log(
          row.tier,
          row.slug,
          result.light?.screenshot ? "L" : "-",
          result.dark?.screenshot ? "D" : "-",
          result.error ?? result.light?.error ?? result.dark?.error ?? ""
        )
        await pause(800)
      }
      await page.close()
    })
  )
} finally {
  await browser.close()
}
await report()
