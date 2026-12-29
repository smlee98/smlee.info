import fs from "node:fs/promises"
import { createRequire } from "node:module"
import { setTimeout as pause } from "node:timers/promises"

const { chromium } = createRequire(
  new URL("../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const input = JSON.parse(
  await fs.readFile(".omx/hero/survey/catalog.json", "utf8")
)
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const mode = process.argv.includes("--local") ? "local" : "official"
const dest = ".omx/hero/finish/" + mode
await fs.mkdir(dest, { recursive: true })
const selected = process.argv.slice(2).filter((x) => !x.startsWith("--"))
const jobs = input.filter((x) => !selected.length || selected.includes(x.slug))
const clickSafe = new Set(
  "switch checkbox checkbox-group checkbox-button-group radio-group radio-button-group toggle-button toggle-button-group tabs segment popover modal accordion disclosure disclosure-group alert-dialog drawer sheet dropdown select combo-box autocomplete date-picker date-range-picker color-picker emoji-picker emoji-reaction-button number-field number-stepper rating pagination list-box tag-group sidebar stepper command cell-select cell-switch cell-color-picker inline-select model-selector chat-tool reasoning agent-progress chain-of-thought file-tree".split(
    " "
  )
)
function observe(el) {
  const doc = el.ownerDocument
  const w = doc.defaultView
  const events = []
  const inspect = () => {
    for (const a of doc.getAnimations()) {
      const node = a.effect?.target
      if (
        !node ||
        (!el.contains(node) &&
          !node.closest(
            "[role=dialog],[role=alertdialog],[role=listbox],[role=menu],[role=tooltip],[data-radix-popper-content-wrapper],[data-slot=popover]"
          ))
      )
        continue
      const t = a.effect.getTiming()
      const item = [
        node.getAttribute("data-slot") ||
          node.getAttribute("role") ||
          node.localName,
        a.transitionProperty || a.animationName || "WAAPI",
        Math.round(t.duration),
        t.easing,
      ].join(":")
      if (events.length < 32 && !events.includes(item)) events.push(item)
    }
  }
  const start = w.performance.now()
  function tick() {
    inspect()
    if (w.performance.now() - start < 2500) w.requestAnimationFrame(tick)
  }
  w.requestAnimationFrame(tick)
  w.__measureEvents = events
}
async function worker() {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 940 },
    colorScheme: "light",
    permissions: [],
    acceptDownloads: false,
    serviceWorkers: "block",
  })
  if (mode === "official")
    await ctx.route("**/*", (route) => {
      const request = route.request()
      return new URL(request.url()).hostname === "agent.heroui.pro" ||
        !["GET", "HEAD", "OPTIONS"].includes(request.method())
        ? route.abort()
        : route.continue()
    })
  const p = await ctx.newPage()
  p.setDefaultTimeout(5000)
  while (jobs.length) {
    const row = jobs.shift()
    const prefix = dest + "/" + row.slug
    if (!selected.length && !process.argv.includes("--refresh")) {
      try {
        if (!JSON.parse(await fs.readFile(prefix + ".json", "utf8")).error)
          continue
      } catch {}
    }
    let info = {}
    try {
      const local = mode === "local"
      const res = await p.goto(
        local
          ? (process.env.SITE_URL ?? "http://127.0.0.1:3174") +
              "/components?component=" +
              row.slug
          : row.url,
        { waitUntil: "domcontentloaded", timeout: 22000 }
      )
      if (!res.ok()) throw Error(res.status())
      const demo = p.locator(".prose .demo-frame").first()
      const root = local
        ? p.locator("[data-ui-demo]")
        : row.tier === "Free"
          ? demo.locator(".docs-demo-stage__demo, .preview").first()
          : demo
              .frameLocator('iframe[src*="/docs/react/demos/"]')
              .first()
              .locator("body")
      await root.waitFor()
      if (local)
        await root
          .locator(":scope > :not([data-preview-loading])")
          .first()
          .waitFor()
      await root.scrollIntoViewIfNeeded()
      await pause(local ? 320 : 500)
      const selector =
        row.slug === "tabs" || row.slug === "segment"
          ? "[role=tab]:not([aria-selected=true]),button[aria-pressed=false]"
          : row.slug === "rating"
            ? "[role=radio],input[type=radio]"
            : 'button:not(:disabled),[role=checkbox],input:not([type=file]),[role=switch],[role=option],[role=slider],textarea,[tabindex="0"],[role=combobox]'
      const box = await root.boundingBox()
      const control = root
        .locator(selector)
        .and(root.locator(':not([data-slot="demo-controls"] *)'))
        .filter({ visible: true })
        .first()
      const hit = (await control.count()) ? control : root
      const r = await hit.boundingBox()
      if (!box || !r || !r.width || !r.height) throw Error("empty")
      const clip = {
        x: Math.max(0, box.x),
        y: Math.max(0, box.y),
        width: Math.min(box.width, 1440 - Math.max(0, box.x)),
        height: Math.min(box.height, 940 - Math.max(0, box.y)),
      }
      const frame = (i) =>
        p.screenshot({
          path: prefix + "-" + i + ".jpg",
          clip,
          type: "jpeg",
          quality: 75,
          timeout: 4200,
        })
      await p.mouse.move(1, 1)
      info = await hit.evaluate((el) => {
        const s = getComputedStyle(el)
        return {
          element:
            el.getAttribute("data-slot") ||
            el.getAttribute("role") ||
            el.localName,
          transition: s.transition,
          animation: s.animationName,
          height: el.offsetHeight,
          radius: s.borderRadius,
        }
      })
      await frame(0)
      await root.evaluate(observe)
      const x = r.x + r.width * 0.45,
        y = r.y + r.height * 0.48
      await p.mouse.move(x, y)
      info.action = "hover"
      if (
        (await control.count()) &&
        (await control.evaluate(
          (el) =>
            !el.closest("a,[type=file]") && el.getAttribute("type") !== "file"
        ))
      ) {
        await p.mouse.down()
        await pause(65)
        await frame(1)
        if (!clickSafe.has(row.slug)) await p.mouse.move(1, 1)
        else info.action = "activate"
        await p.mouse.up()
        if (info.action !== "activate") info.action = "press-cancel"
      } else {
        await pause(95)
        await frame(1)
        await p.mouse.move(x + r.width * 0.2, y)
      }
      await pause(350)
      await frame(2)
      if (info.action === "activate") await p.keyboard.press("Escape")
      await pause(125)
      info.events = await root.evaluate(
        (el) => el.ownerDocument.defaultView.__measureEvents ?? []
      )
    } catch (e) {
      info.error = String(e).slice(0, 160)
      await p.mouse.up().catch(() => {})
    }
    await fs.writeFile(prefix + ".json", JSON.stringify(info, null, 2))
    console.log(row.slug, info.error ?? info.action, info.events?.length ?? 0)
  }
  await ctx.close()
}
try {
  await Promise.all([worker(), worker()])
} finally {
  await browser.close()
}
