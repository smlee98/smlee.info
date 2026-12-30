import assert from "node:assert/strict"
import fs from "node:fs"

import { launchBrowser } from "../shared/browser.mjs"
import { expectToast } from "../shared/expect-toast.mjs"

const browser = await launchBrowser()
const root = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const dir = ".omx/showcase"
fs.mkdirSync(dir, { recursive: true })
function luminance(rgb) {
  return rgb
    .map((n) => n / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
    .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0)
}
const ratios = []
try {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 950 },
      colorScheme: theme,
      permissions: ["clipboard-read", "clipboard-write"],
    })
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text().slice(-700))
    })
    await page.addInitScript((theme) => (localStorage.theme = theme), theme)
    await page.addInitScript(() => {
      navigator.clipboard.writeText = async (text) => {
        window.copiedText = text
      }
      navigator.clipboard.readText = async () => window.copiedText ?? ""
    })
    await page.goto(root + "/components", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    })
    const demo = (slug) => page.locator('[data-demo="' + slug + '"]')
    const save = demo("button").getByRole("button", { name: "변경사항 저장" })
    await save.waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(550)
    await page.screenshot({ path: dir + "/after-" + theme + ".png" })
    const palette = page.getByRole("group", { name: "강조 색상", exact: true })
    const sample = async (name, state) => {
      await page.waitForTimeout(200)
      const [fg, bg] = await save.evaluate((btn) => {
        const ctx = document.createElement("canvas").getContext("2d")
        const read = (css) => {
          ctx.fillStyle = css
          ctx.fillRect(0, 0, 1, 1)
          return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
        }
        return [
          read(getComputedStyle(btn).color),
          read(getComputedStyle(btn, "::before").backgroundColor),
        ]
      })
      const a = luminance(fg),
        b = luminance(bg)
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      ratios.push({
        theme,
        name,
        state,
        bg,
        fg,
        ratio: Number(ratio.toFixed(2)),
      })
      assert.ok(ratio >= 4.5, JSON.stringify(ratios.at(-1)))
    }
    for (const name of ["파랑", "보라", "라즈베리", "청록", "차콜"]) {
      const pick = palette.getByRole("radio", { name })
      await pick.check({ force: true })
      await page.mouse.move(4, 4)
      await sample(name, "rest")
      await save.hover()
      await sample(name, "hover")
      await page.mouse.down()
      await sample(name, "press")
      await page.mouse.move(4, 4)
      await page.mouse.up()
      assert.equal(await save.getAttribute("aria-busy"), "false")
    }
    const search = page.getByRole("searchbox", { name: "컴포넌트 검색" })
    await search.fill("색상 선택")
    const picker = demo("color-picker")
    const trigger = picker.locator(".showcase-frame button").first()
    const center = async (element) => {
      const { x, width } = await element.boundingBox()
      return x + width / 2
    }
    for (const [width, columns] of [
      [1440, 3],
      [860, 2],
      [360, 1],
    ]) {
      await page.setViewportSize({ width, height: 950 })
      assert.equal(
        await page
          .locator(".showcase-grid")
          .first()
          .evaluate(
            (grid) =>
              getComputedStyle(grid).gridTemplateColumns.split(" ").length
          ),
        columns
      )
      await trigger.waitFor()
      const delta = Math.abs((await center(trigger)) - (await center(picker)))
      assert.ok(delta < 1, "ColorPicker trigger offset: " + delta)
      await trigger.click()
      const popup = page.getByRole("dialog", { name: "색상 선택" })
      await popup.waitFor()
      await popup.evaluate(async (el) => {
        await Promise.all(el.getAnimations().map((a) => a.finished))
      })
      assert.ok(Math.abs((await center(popup)) - (await center(trigger))) < 1)
      await page.keyboard.press("Escape")
      await popup.waitFor({ state: "detached" })
      assert.ok(await trigger.evaluate((el) => el === document.activeElement))
    }
    await search.fill("Table")
    const table = demo("table").locator("[data-slot=table-container]")
    for (const width of [360, 320, 375]) {
      await page.setViewportSize({ width, height: 950 })
      const more = demo("table").getByRole("button", {
        name: /더 보기|더 불러오기/,
      })
      if (!(await table.getByText("120,000", { exact: true }).count()))
        await more.click()
      await table.getByText("120,000", { exact: true }).waitFor()
      const select = table.getByRole("checkbox", { name: "검색 선택" })
      await select.scrollIntoViewIfNeeded()
      const box = await select.boundingBox()
      const checked = await select.isChecked()
      // The actual hit target includes the cell padding, beyond the 16px glyph.
      await page.mouse.click(box.x - 4, box.y + box.height / 2)
      assert.equal(await select.isChecked(), !checked)
      await select.press("Space")
      assert.equal(await select.isChecked(), checked)
      assert.ok(
        await table.evaluate((el) => el.scrollWidth <= el.clientWidth),
        "mobile table columns clipped at " + width
      )
      assert.ok(
        await table.locator("tbody td:last-child").evaluateAll(
          (cells) =>
            cells.length === 6 &&
            cells.every((cell) => {
              const range = document.createRange()
              range.selectNodeContents(cell)
              return range.getClientRects().length === 1
            })
        ),
        "amounts must fit on one line at " + width
      )
    }
    await page.setViewportSize({ width: 360, height: 950 })
    await search.fill("PromptSuggestion")
    const suggestions = demo("prompt-input")
    const question = suggestions.getByRole("button", {
      name: /제품 출시 체크리스트/,
    })
    const nextQuestion = suggestions.getByRole("button", {
      name: /회의에서 결정한/,
    })
    await question.waitFor()
    assert.ok(
      (await nextQuestion.boundingBox()).y > (await question.boundingBox()).y
    )
    const input = suggestions.getByRole("textbox")
    const height = (await input.boundingBox()).height
    await input.fill("하나\n둘\n셋\n넷")
    assert.ok((await input.boundingBox()).height > height)
    await input.fill("")
    assert.equal((await input.boundingBox()).height, height)
    await page.setViewportSize({ width: 1440, height: 950 })
    await search.fill("modal")
    const profile = demo("modal").getByRole("button", { name: "프로필 보기" })
    await profile.click()
    const dialog = page.getByRole("dialog")
    await dialog
      .getByRole("textbox", { name: "이름", exact: true })
      .fill("이도윤")
    await dialog.getByRole("button", { name: "저장", exact: true }).click()
    await demo("modal").getByText("이도윤").waitFor()
    await expectToast(demo("modal"), "프로필을 저장했어요.")
    await profile.click()
    await dialog
      .getByRole("textbox", { name: "이름", exact: true })
      .fill("취소할 이름")
    await dialog.getByRole("button", { name: "취소" }).click()
    await dialog.waitFor({ state: "hidden" })
    await demo("modal").getByText("이도윤").waitFor()
    await search.fill("Popover")
    await demo("popover")
      .getByRole("button", { name: /문서 정렬.*최근 수정순/ })
      .click()
    await page.getByRole("button", { name: "이름순", exact: true }).click()
    await demo("popover")
      .getByRole("button", { name: /문서 정렬.*이름순/ })
      .waitFor()
    await search.fill("InputGroup")
    await demo("input").locator(".showcase-caption").click()
    await page.waitForURL(
      (url) => url.pathname === "/components/view/input-group"
    )
    const path = page.locator(".showcase-detail")
    await path.getByRole("textbox").fill("notes")
    await path.getByRole("button", { name: "주소 복사" }).click()
    await expectToast(path, "주소를 복사했어요.", "복사했어요")
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      "https://smlee.info/notes"
    )
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log(
    "PASS 30 contrast states, 3/2/1 columns, picker centering/focus, mobile table and composer, save cancellation, modal save/cancel, sort, path copy",
    Math.min(...ratios.map((row) => row.ratio))
  )
} finally {
  fs.writeFileSync(dir + "/contrast.json", JSON.stringify(ratios, null, 2))
  await browser.close()
}
