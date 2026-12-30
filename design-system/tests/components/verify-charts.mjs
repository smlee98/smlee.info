import assert from "node:assert/strict"
import fs from "node:fs"

import { launchBrowser } from "../shared/browser.mjs"

const output = process.env.SML_EVIDENCE || ".omx/hero"
fs.mkdirSync(output, { recursive: true })

async function assertValuesOutsidePlot(group) {
  const bounds = await group.evaluate((el) => {
    const status = el.querySelector('[role="status"]').getBoundingClientRect()
    const plot = el.querySelector("svg").getBoundingClientRect()
    return { bottom: status.bottom, top: plot.top }
  })
  assert.ok(bounds.bottom <= bounds.top, "Values cover the plot")
}

async function verifyPie(demo, name) {
  const group = demo.getByRole("group", { name: /기능별 이용 비중/ })
  const table = demo.getByRole("table")
  const legend = (label) =>
    demo.getByRole("button", { name: label + " 표시", exact: true })
  const chat = demo.getByRole("button", { name: "대화 선택" })
  await chat.waitFor()
  const colors = await demo
    .locator('button [data-slot="chart-key"]:visible')
    .evaluateAll((keys) =>
      keys.map((key) => getComputedStyle(key).backgroundColor)
    )
  assert.equal(new Set(colors).size, 3)

  async function check(total, ratio, indexes) {
    const title =
      "기능별 이용 비중 · " +
      (total === 200 ? "" : "표시 중 " + total + "건 / ") +
      "전체 200건"
    await demo
      .getByRole("table", { name: title + " 데이터", exact: true })
      .waitFor()
    const caption = demo.locator("figcaption:visible")
    assert.equal(await caption.innerText(), title)
    assert.equal(
      await group.getAttribute("aria-labelledby"),
      await caption.locator("span").getAttribute("id")
    )
    assert.equal(
      await group.evaluate((el) => getComputedStyle(el, "::before").content),
      '"대화"'
    )
    assert.ok(await caption.evaluate((el) => el.scrollWidth <= el.clientWidth))
    const rows = await table.locator("tbody tr").allTextContents()
    assert.deepEqual(
      rows,
      indexes.map((i) => ["문서116건", "검색58건", "대화26건"][i])
    )
    assert.equal(await group.locator("svg text").textContent(), "26건" + ratio)
    assert.equal(await chat.getAttribute("aria-current"), "true")
    const strokes = await group
      .locator("svg path[stroke]")
      .evaluateAll((paths) =>
        paths.map((path) => getComputedStyle(path).stroke)
      )
    assert.deepEqual(
      strokes,
      indexes.map((i) => colors[i])
    )
    await demo.screenshot({
      path: output + "/pie-" + name + "-" + total + ".png",
    })
  }

  await group.press("Home")
  await group.press("ArrowRight")
  await group.press("Space")
  await group.press("Escape")
  assert.equal(await group.locator("svg text").textContent(), "58건29%")
  assert.equal(
    await demo
      .getByRole("button", { name: "검색 선택" })
      .getAttribute("aria-current"),
    "true"
  )
  await group.press("End")
  await demo.getByRole("status").waitFor()
  await group.press("Enter")
  await group.press("Escape")
  await demo.getByRole("status").waitFor({ state: "hidden" })
  await check(200, "13%", [0, 1, 2])
  await legend("검색").press("Space")
  await check(142, "18.3%", [0, 2])
  await legend("검색").press("Space")
  await check(200, "13%", [0, 1, 2])
  await legend("문서").press("Space")
  await check(84, "31%", [1, 2])
  await legend("문서").press("Space")
  await check(200, "13%", [0, 1, 2])
  await legend("대화").press("Space")
  assert.ok(await chat.isDisabled())
  assert.equal(await chat.getAttribute("aria-current"), null)
  assert.equal(await group.locator("svg text").textContent(), "174건")
  await legend("검색").press("Space")
  await legend("문서").press("Space")
  await demo.getByText("표시할 데이터가 없어요.", { exact: true }).waitFor()
  assert.equal(await table.locator("tbody tr").count(), 0)
  assert.equal(await demo.locator("svg:visible text").count(), 0)
  await legend("대화").press("Space")
  await chat.press("Enter")
  await check(26, "100%", [2])
  await legend("문서").press("Space")
  await legend("검색").press("Space")
  await check(200, "13%", [0, 1, 2])
  console.log("PieChart", name, "PASS")
}

const b = await launchBrowser(process.env.BROWSER_PATH)
for (const extra of [
  { viewport: { width: 1280, height: 850 } },
  {
    viewport: { width: 390, height: 844 },
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  },
]) {
  const p = await b.newPage(extra)
  const errors = []
  p.on("pageerror", (e) => errors.push(e.message))
  for (const slug of [
    "area-chart",
    "bar-chart",
    "chart-tooltip",
    "composed-chart",
    "line-chart",
    "pie-chart",
    "radar-chart",
    "radial-chart",
  ]) {
    await p.goto(
      (process.env.COMPONENTS_URL || "http://127.0.0.1:3174/components") +
        "/view/" +
        slug,
      { waitUntil: "networkidle" }
    )
    const demo = p.locator("[data-ui-demo=" + slug + "]")
    const group = demo.locator(
      '[role="group"][aria-labelledby][tabindex="0"]:visible'
    )
    await group.waitFor()
    await p.waitForTimeout(300)
    await group.press("Home")
    await demo.getByRole("status").waitFor()
    const value = (await demo.getByRole("status").textContent()).trim()
    await assertValuesOutsidePlot(group)
    assert.match(value, /^(월|문서|사용성)/)
    await group.press("ArrowRight")
    const next = (await demo.getByRole("status").textContent()).trim()
    assert.notEqual(value, next)
    await assertValuesOutsidePlot(group)
    if (slug === "bar-chart") assert.match(next, /-12/)
    assert.equal(
      await demo.getByRole("table").locator("tbody tr").count(),
      ["pie-chart", "radial-chart"].includes(slug) ? 3 : 5
    )
    if (["area-chart", "pie-chart", "radar-chart"].includes(slug))
      await p.screenshot({
        path: output + "/local-" + slug + "-" + extra.viewport.width + ".png",
      })
    await group.press("End")
    await assertValuesOutsidePlot(group)
    await group.press("Escape")
    await demo.getByRole("status").waitFor({ state: "hidden" })
    if (slug === "radial-chart") {
      await group.press("Home")
      await group.press("ArrowRight")
      await group.press("Enter")
      await group.press("Escape")
      const selectedLabel = () =>
        group.evaluate((el) => getComputedStyle(el, "::before").content)
      assert.equal(await selectedLabel(), '"검색"')
      assert.equal(await group.locator("svg text").textContent(), "62%")
      const toggle = demo.getByRole("button", {
        name: "검색 표시",
        exact: true,
      })
      await toggle.press("Space")
      assert.equal(await selectedLabel(), "none")
      await toggle.press("Space")
      assert.equal(await selectedLabel(), '"검색"')
    }
    const legend = demo.getByRole("button", { name: / 표시$/ }).first()
    const key = await legend.getAttribute("aria-label")
    await legend.press("Space")
    assert.equal(await legend.getAttribute("aria-pressed"), "false")
    const grid = demo.getByRole("table")
    if (["pie-chart", "radial-chart"].includes(slug))
      assert.equal(await grid.locator("tbody tr").count(), 2)
    else
      assert.equal(
        await grid
          .getByRole("columnheader", {
            name: key?.replace(/ 표시$/, ""),
            exact: true,
          })
          .count(),
        0
      )
    await legend.press("Space")
    assert.equal(await legend.getAttribute("aria-pressed"), "true")
    if (slug === "area-chart" && extra.viewport.width === 1280) {
      const slot = await demo
        .locator("svg:visible rect[fill=transparent]")
        .nth(2)
        .boundingBox()
      await p.mouse.move(slot.x + slot.width / 2, slot.y + 20)
      assert.match(await demo.getByRole("status").textContent(), /^수/)
      await p.mouse.move(5, 5)
      await demo.getByRole("status").waitFor({ state: "hidden" })
    }
    if (slug === "line-chart") {
      const toggle = demo.getByRole("button", { name: "신청 표시" })
      await toggle.press("Space")
      await demo.getByRole("radio", { name: "면" }).click()
      await demo.getByRole("radio", { name: "선" }).click()
      assert.equal(await toggle.getAttribute("aria-pressed"), "false")
      await toggle.press("Space")
      await group.press("Home")
      await group.press("ArrowRight")
      await group.press("ArrowRight")
      assert.match(await demo.getByRole("status").innerText(), /수/)
      await group.press("Enter")
      await group.press("Escape")
      await demo.getByText("수요일 · 방문", { exact: true }).waitFor()
      await demo.getByText("54건", { exact: true }).first().waitFor()
      await demo.getByRole("radio", { name: "혼합" }).click()
      await demo.getByText("수요일 · 방문", { exact: true }).waitFor()
      await demo.getByText("54건", { exact: true }).first().waitFor()
    }
    console.log(extra.viewport.width, slug, next)
  }
  assert.deepEqual(errors, [])
  await p.close()
}
for (const width of [1440, 390, 320]) {
  for (const colorScheme of ["light", "dark"]) {
    const p = await b.newPage({
      viewport: { width, height: width === 1440 ? 900 : 844 },
      isMobile: width !== 1440,
      hasTouch: width !== 1440,
      colorScheme,
    })
    const errors = []
    p.on("pageerror", (error) => errors.push(error.message))
    await p.goto(
      (process.env.COMPONENTS_URL || "http://127.0.0.1:3174/components") +
        "/view/pie-chart",
      { waitUntil: "domcontentloaded" }
    )
    await verifyPie(
      p.locator('[data-ui-demo="pie-chart"]'),
      width + "-" + colorScheme
    )
    assert.deepEqual(errors, [])
    await p.close()
  }
}
await b.close()
