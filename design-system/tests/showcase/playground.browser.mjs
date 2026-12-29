import assert from "node:assert/strict"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
try {
  const errors = []
  for (const width of [1360, 320]) {
    const mobile = width === 320
    const page = await browser.newPage({
      viewport: { width, height: 880 },
      isMobile: mobile,
      hasTouch: mobile,
      colorScheme: mobile ? "dark" : "light",
      reducedMotion: mobile ? "reduce" : "no-preference",
      permissions: ["clipboard-read", "clipboard-write"],
    })
    page.on("pageerror", (e) => errors.push(e.message))
    page.setDefaultTimeout(16000)
    const stage = page.locator(".showcase-detail")
    const controls = page.getByRole("group", { name: "예제 설정", exact: true })
    const source = page.locator("pre[data-example]")
    const open = async (slug) => {
      await page.goto(site + "/components/view/" + slug, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      })
      await controls.waitFor()
      await source.filter({ hasText: "function Example" }).waitFor()
    }
    const choose = async (name, label) => {
      await controls.getByRole("combobox", { name, exact: true }).click()
      await page.getByRole("option", { name: label, exact: true }).click()
    }
    const check = (name) =>
      controls.getByRole("checkbox", { name, exact: true }).click()
    const verify = async (...fields) => {
      for (const field of fields)
        await source.filter({ hasText: field }).waitFor()
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1
        )
      )
    }
    const share = async () => {
      await page.getByRole("button", { name: "링크 복사", exact: true }).click()
      const href = await page.evaluate(() => navigator.clipboard.readText())
      assert.ok(new URL(href).searchParams.has("settings"))
      await page.goto(href, { waitUntil: "domcontentloaded" })
      await controls.waitFor()
    }
    await open("button")
    await choose("모서리", "둥글게")
    await check("비활성")
    await verify('radius = "round"', "disabled = true")
    await share()
    await verify('radius = "round"', "disabled = true")
    assert.ok(await stage.getByRole("button").isDisabled())
    assert.equal(
      await stage
        .getByRole("button")
        .evaluate((el) => getComputedStyle(el).borderRadius),
      "999px"
    )
    await page.getByRole("button", { name: "예제 초기화", exact: true }).click()
    await verify('radius = "default"', "disabled = false")
    assert.ok(await stage.getByRole("button").isEnabled())
    await open("switch")
    await check("이메일 요약")
    const digest = stage.getByRole("switch", { name: "이메일 요약" })
    assert.equal(await digest.getAttribute("aria-checked"), "true")
    await verify("digest = true")
    await digest.click()
    await verify("digest = false")
    await check("비활성")
    assert.ok(await digest.isDisabled())
    await open("input")
    await choose("입력 크기", "크게")
    await check("지우기 버튼")
    await verify('size = "lg"', "clearable = false")
    assert.equal(
      await stage
        .locator("[data-slot=floating-field]")
        .evaluate((el) => el.offsetHeight),
      56
    )
    assert.ok(
      await stage.getByRole("button", { name: "입력값 지우기" }).isHidden()
    )
    await open("avatar")
    await check("대체 이미지")
    await choose("접속 상태", "온라인")
    await verify("fallback = true", 'status = "online"')
    await stage.getByText("산", { exact: true }).waitFor()
    await stage.getByRole("img", { name: "온라인" }).waitFor()
    await open("badge")
    await choose("배지 스타일", "성공")
    await choose("배지 크기", "크게")
    await choose("표시 위치", "아래")
    await verify('variant = "success"', 'size = "lg"', 'placement = "bottom"')
    const news = stage.getByRole("button", { name: "새 소식 8개" })
    const badge = news.locator('[data-slot="badge"]')
    assert.equal(await news.evaluate((el) => el.offsetHeight), 44)
    assert.equal(await badge.evaluate((el) => el.offsetHeight), 20)
    assert.equal(await badge.innerText(), "8")
    assert.ok((await badge.boundingBox()).y > (await news.boundingBox()).y + 20)
    await news.press("Enter")
    await page.getByText("읽지 않은 소식이 8개 있어요.").waitFor()
    await page.keyboard.press("Escape")
    await news.and(page.locator(":focus")).waitFor()
    await open("progress-bar")
    await stage.getByRole("button").click()
    await verify("start = 80")
    await check("진행률 미정")
    await verify("indeterminate = true")
    assert.equal(
      await stage.getByRole("progressbar").getAttribute("aria-valuenow"),
      null
    )
    await stage.getByRole("button").click()
    await verify("indeterminate = false", "start = 20")
    await open("progress-circle")
    await choose("지름", "72px")
    await check("진행률 미정")
    await verify("size = 72", "indeterminate = true")
    assert.equal(await stage.locator("svg").getAttribute("width"), "72")
    await open("modal")
    await choose("표시 위치", "아래")
    await verify('placement = "bottom"')
    await stage.getByRole("button").click()
    const dialog = page.getByRole("dialog")
    await dialog.waitFor()
    await page.waitForFunction(
      () =>
        Math.abs(
          innerHeight -
            document.querySelector("[role=dialog]").getBoundingClientRect()
              .bottom -
            16
        ) < 2
    )
    await page.keyboard.press("Escape")
    await open("table")
    await check("행 선택")
    await choose("행 간격", "좁게")
    await choose("페이지 이동", "직접")
    await choose("한 번에 표시", "2행")
    await verify('density = "compact"', "selection = false", "pageSize = 2")
    assert.equal(await stage.getByRole("checkbox").count(), 0)
    assert.equal(await stage.locator("tbody tr").count(), 2)
    await stage.getByRole("button", { name: "이전" }).waitFor()
    await stage.getByRole("button", { name: "다음" }).click()
    await stage.getByText("프로필", { exact: true }).waitFor()
    await stage.getByRole("button", { name: "이전" }).click()
    await stage.getByText("검색", { exact: true }).waitFor()
    assert.equal(
      await stage
        .locator("td")
        .first()
        .evaluate((el) => getComputedStyle(el).paddingTop),
      "4px"
    )
    for (const [slug, label, value, expected] of [
      ["tabs", "선택한 탭", "설정", 'selected = "people"'],
      ["radio-group", "배송 방법", "빠른 배송", 'delivery = "빠른 배송"'],
      ["text-area", "글자 수 제한", "60자", "maxLength = 60"],
      ["input-otp", "코드 길이", "4자리", "length = 4"],
      ["avatar-group", "표시 인원", "2", "max = 2"],
      ["accordion", "스타일", "목록", 'appearance = "list"'],
    ]) {
      await open(slug)
      if (slug === "input-otp") await stage.locator("input").fill("123456")
      await choose(label, value)
      await verify(expected)
      if (slug === "input-otp")
        assert.equal(await stage.locator("input").inputValue(), "1234")
      if (slug === "accordion")
        assert.equal(
          await stage.locator('[data-lab-accordion="list"]').count(),
          2
        )
    }
    await open("toggle-button")
    await stage.getByRole("button").click()
    await verify("pressed = true")
    await check("선택")
    await verify("pressed = false")
    await page.goto(site + "/components", { waitUntil: "domcontentloaded" })
    for (const [slug, count] of [
      ["button", 3],
      ["switch", 1],
      ["input", 3],
      ["table", 0],
      ["badge", 1],
      ["progress-bar", 1],
      ["avatar", 2],
      ["modal", 2],
      ["text-area", 0],
      ["tabs", 2],
    ]) {
      const frame = page.locator('[data-demo="' + slug + '"] .showcase-frame')
      await frame.scrollIntoViewIfNeeded()
      await frame
        .locator(":scope > :not([data-preview-loading])")
        .first()
        .waitFor()
      const shelf = frame.locator("[data-slot=demo-controls]")
      if (!mobile) await frame.hover()
      if (count > 0) {
        await shelf.waitFor()
        assert.equal(
          await shelf.locator("[role=checkbox], [role=combobox]").count(),
          count,
          slug
        )
        const overlap = await shelf.evaluate(
          (el) =>
            el.previousElementSibling.getBoundingClientRect().bottom -
            el.getBoundingClientRect().top
        )
        assert.ok(overlap <= 1, slug + " shelf overlaps by " + overlap)
      } else assert.equal(await shelf.count(), 0)
    }
    console.log(
      "PASS 16 playgrounds, code sync, share and reset at " + width + "px"
    )
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
