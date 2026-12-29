import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const base = (process.env.SITE_URL ?? "http://127.0.0.1:3174") + "/components"
const browser = await launchBrowser()

try {
  for (const [width, query] of [
    [1440, "component=list-view"],
    [375, "q=ListView"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    page.setDefaultTimeout(15000)
    await page.goto(base + "?" + query)
    const list = page
      .locator('[data-ui-demo="list-view"]')
      .getByRole("group", { name: "항목 선택" })
    const items = list.getByRole("radio")

    async function assertFocusRing(index) {
      const item = items.nth(index)
      assert.ok(await item.isChecked(), "The focused row should be selected")
      const { boxShadow, top, bottom, outerTop, outerBottom, focused } =
        await item.evaluate((input) => {
          const row = getComputedStyle(input.parentElement)
          const frame = getComputedStyle(input.closest("fieldset"))
          return {
            boxShadow: row.boxShadow,
            top: [row.borderTopLeftRadius, row.borderTopRightRadius],
            bottom: [row.borderBottomLeftRadius, row.borderBottomRightRadius],
            outerTop: [frame.borderTopLeftRadius, frame.borderTopRightRadius],
            outerBottom: [
              frame.borderBottomLeftRadius,
              frame.borderBottomRightRadius,
            ],
            focused: document.activeElement === input,
          }
        })
      assert.ok(focused, `Item ${index} retains focus`)
      assert.match(boxShadow, /\binset\b/, "Focus ring should be visible")
      assert.deepEqual(top, index === 0 ? outerTop : ["0px", "0px"])
      assert.deepEqual(bottom, index === 2 ? outerBottom : ["0px", "0px"])
    }

    await items.first().click()
    await assertFocusRing(0)
    await page.keyboard.press("ArrowDown")
    await assertFocusRing(1)
    await items.last().click()
    await assertFocusRing(2)
    await page.keyboard.press("ArrowDown")
    await assertFocusRing(0)
    await page.close()
  }
  console.log(
    "PASS ListView corner-safe inset ring, click and keyboard selection"
  )
} finally {
  await browser.close()
}
