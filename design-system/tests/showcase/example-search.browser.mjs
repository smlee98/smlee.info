import assert from "node:assert/strict"

import { launchBrowser } from "../shared/browser.mjs"

const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await launchBrowser()
const cases = [
  ["NumberField", "number-field", "NumberField"],
  ["NumberStepper", "number-field", "NumberField", "NumberStepper"],
  ["RadioButtonGroup", "radio-group", "RadioGroup", "RadioButtonGroup"],
  ["RadioButonGroup", "radio-group", "RadioGroup", "RadioButtonGroup"],
  ...["배송 방법", "ㅂㅅㅂㅂ", "라디오", "Radio Group"].map((query) => [
    query,
    "radio-group",
    "RadioGroup",
  ]),
]
try {
  for (const width of [390, 320, 1440]) {
    for (const colorScheme of ["light", "dark"]) {
      const touch = width < 600
      const page = await browser.newPage({
        viewport: { width, height: touch ? 844 : 900 },
        isMobile: touch,
        hasTouch: touch,
        colorScheme,
      })
      const activate = (locator) => (touch ? locator.tap() : locator.click())
      const search = page.locator("[data-gallery-search]")
      await page.goto(site + "/components")
      await page.locator('[data-gallery-ready="true"]').waitFor()
      for (const [query, slug, name, child] of cases) {
        await search.fill(query)
        await page.waitForURL((url) => url.searchParams.get("q") === query)
        const card = page.locator('[data-demo="' + slug + '"]')
        const link = card.locator("a.showcase-caption")
        await link.waitFor()
        assert.equal(await page.locator("[data-demo]").count(), 1, query)
        assert.equal(await link.count(), 1)
        assert.equal((await link.textContent()).trim(), name)
        assert.equal(await link.locator('svg[aria-hidden="true"]').count(), 1)
        const hint = card.locator("[data-example-match]")
        assert.equal(await hint.count(), child ? 1 : 0, query)
        if (child) {
          assert.equal(await hint.innerText(), child + " 예제 포함")
          assert.equal(
            await hint.getAttribute("id"),
            await link.getAttribute("aria-describedby")
          )
          assert.equal(
            await hint.evaluate((el) => !!el.closest("a") || el.tabIndex >= 0),
            false
          )
          const bounds = await hint.evaluate((el) => {
            const card = el.closest("[data-demo]").getBoundingClientRect()
            const rect = el.getBoundingClientRect()
            const demo = el
              .closest("[data-demo]")
              .querySelector(".showcase-frame")
            return {
              fits:
                rect.left >= card.left &&
                rect.right <= card.right &&
                rect.bottom <= card.bottom &&
                demo.getBoundingClientRect().bottom <= rect.top,
              wraps:
                el.scrollWidth > el.clientWidth ||
                rect.height > parseFloat(getComputedStyle(el).lineHeight) + 1,
            }
          })
          assert.deepEqual(bounds, { fits: true, wraps: false }, query)
        }
        if (
          query !== child &&
          query !== "NumberField" &&
          query !== "RadioButonGroup"
        )
          continue
        const childSlug = (child ?? name)
          .replace(/([a-z])([A-Z])/g, "$1-$2")
          .toLowerCase()
        const childPath = "/components/view/" + childSlug
        if (slug === "radio-group") {
          await activate(
            card.getByRole("radio", { name: "빠른 배송", exact: true })
          )
          assert.equal(new URL(page.url()).pathname, "/components")
        }
        await search.press("ArrowDown")
        await link.and(page.locator(":focus")).waitFor()
        await link.press("Enter")
        await page.waitForURL((url) => url.pathname === childPath)
        await page
          .locator('.example-switcher a[aria-current="page"]')
          .filter({ hasText: child ?? name })
          .waitFor()
        const detail = page.locator(".showcase-detail")
        if (slug === "radio-group") {
          await activate(
            detail.getByRole("radio", { name: "연간", exact: true })
          )
          await detail.getByText("월 9,900원").waitFor()
          await page.goBack()
        } else {
          const value = detail.getByRole("spinbutton")
          const field = query === "NumberField"
          if (field) await value.fill("123456")
          else await activate(detail.getByRole("button", { name: /늘리기/ }))
          assert.equal(await value.inputValue(), field ? "123456" : "10")
          await activate(page.locator('button[title="예제 초기화"]'))
          assert.equal(await value.inputValue(), field ? "9900" : "9")
          await activate(
            page.getByRole("button", { name: "목록으로", exact: true })
          )
        }
        await page.waitForURL(
          (url) =>
            url.pathname === "/components" &&
            url.searchParams.get("q") === query
        )
        await link.and(page.locator(":focus")).waitFor()
        assert.equal(await search.inputValue(), query)
        if (child) assert.equal(await hint.innerText(), child + " 예제 포함")
      }
      await search.fill("AppLayout")
      await page.waitForURL((url) => url.searchParams.get("q") === "AppLayout")
      const workspace = page.locator(
        '[data-block-suggestion="block-sidebar"] a.showcase-caption'
      )
      await activate(workspace)
      await page
        .getByRole("heading", { name: "AppLayout", exact: true })
        .waitFor()
      await activate(
        page.getByRole("button", { name: "목록으로", exact: true })
      )
      await page.waitForURL(
        (url) =>
          url.pathname === "/components" &&
          url.searchParams.get("q") === "AppLayout"
      )
      await workspace.and(page.locator(":focus")).waitFor()
      assert.equal(await search.inputValue(), "AppLayout")

      await search.fill("group")
      const matched = page.locator('[data-demo="checkbox"]')
      const names = matched.locator("[data-example-match]")
      await names.waitFor()
      assert.equal(
        await names.innerText(),
        "CheckboxGroup, CheckboxButtonGroup 예제 포함"
      )
      assert.equal(await matched.locator("a.showcase-caption").count(), 1)
      assert.ok(await names.evaluate((el) => el.scrollWidth <= el.clientWidth))

      await search.fill("NumberRoll")
      await page.waitForURL((url) => url.searchParams.get("q") === "NumberRoll")
      assert.deepEqual(
        await page
          .locator("[data-demo]")
          .evaluateAll((nodes) => nodes.map((el) => el.dataset.demo)),
        ["number-value"]
      )
      await search.clear()
      await page.waitForURL((url) => !url.searchParams.has("q"))
      await page.waitForFunction(
        () => document.querySelectorAll("[data-demo]").length === 69
      )
      assert.equal(await page.locator("[data-example-match]").count(), 0)
      assert.equal(
        new Set(
          await page
            .locator("[data-demo]")
            .evaluateAll((els) => els.map((el) => el.dataset.demo))
        ).size,
        69
      )
      await page.goto(site + "/components?component=number-roll")
      await page.locator('[data-gallery-ready="true"]').waitFor()
      await page
        .getByRole("heading", { name: "NumberRoll", exact: true })
        .waitFor()
      await activate(
        page.getByRole("button", { name: "목록으로", exact: true })
      )
      await search.waitFor()
      assert.equal(new URL(page.url()).searchParams.has("component"), false)
      console.log(
        "PASS",
        width,
        colorScheme,
        "example matches and search reset"
      )
      await page.close()
    }
  }
} finally {
  await browser.close()
}
