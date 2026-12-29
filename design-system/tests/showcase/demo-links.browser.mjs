import assert from "node:assert/strict"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const site = process.env.SITE_URL ?? "http://127.0.0.1:3174"
try {
  for (const touch of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: touch ? 360 : 1280, height: 850 },
      hasTouch: touch,
    })
    page.setDefaultTimeout(10000)
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (event) => {
      if (event.type() === "error") errors.push(event.text())
    })
    const activate = (control) =>
      touch ? control.tap() : control.press("Enter")
    const cases = {
      card: async (d) => {
        await activate(d.getByRole("button", { name: "문서 미리보기" }))
        await d.getByText(/자주 쓰는 버튼/).waitFor()
      },
      breadcrumbs: async (d) => {
        await activate(d.getByRole("button", { name: "홈", exact: true }))
        assert.equal(
          await d.locator('[aria-current="page"]').innerText(),
          "처음"
        )
      },
      "hover-card": async (d) => {
        const trigger = d.getByRole("button", { name: "이승민 프로필" })
        const card = page.locator('[data-slot="hover-card-content"]')
        await activate(trigger)
        await card.getByText("프론트엔드 엔지니어", { exact: true }).waitFor()
        await page.keyboard.press("Escape")
        await card.waitFor({ state: "hidden" })
        // Check beyond the hover delay: a stale focus timeout used to reopen it.
        await page.waitForTimeout(320)
        assert.equal(await card.isVisible(), false)
        assert.equal(await trigger.getAttribute("aria-expanded"), "false")
        assert.ok(await trigger.evaluate((el) => el === document.activeElement))
        await activate(trigger)
        if (touch) {
          await card.waitFor()
          await activate(trigger)
          await card.waitFor({ state: "hidden" })
          await activate(trigger)
        }
        await activate(card.getByRole("link", { name: "가이드 요약 읽기" }))
        await d
          .getByRole("status")
          .filter({ hasText: /설치 코드/ })
          .waitFor()
        await card.waitFor({ state: "hidden" })
      },
      sidebar: async (d) => {
        if (touch)
          await activate(d.getByRole("button", { name: "사이드바 토글" }))
        const sidebar = touch ? page.getByRole("dialog") : d
        await activate(sidebar.getByRole("button", { name: "블로그" }))
        if (touch) await page.keyboard.press("Escape")
        await d.getByText("블로그 초안").waitFor()
      },
      navbar: async (d) => {
        let nav = d
        if (touch) {
          await activate(d.getByRole("button", { name: "메뉴 열기" }))
          nav = page.getByRole("dialog")
        }
        await activate(nav.getByRole("button", { name: "블로그" }))
        await d.getByRole("status").getByText("블로그 미리보기").waitFor()
      },
      link: async (d) => {
        await activate(
          d.getByRole("link", { name: "버튼 사용법과 상황에 맞는 이름 짓기" })
        )
        await d.getByText(/한 버튼에는 한 가지 행동/).waitFor()
      },
      markdown: async (d) => {
        await activate(d.getByRole("link", { name: "공식 문서를 참고해요" }))
        await d.getByText(/문서 요약:/).waitFor()
      },
      "chat-source": async (d) => {
        const sources = d.getByRole("list", { name: "인용한 자료" })
        await activate(
          sources.getByRole("button", { name: "React API", exact: true })
        )
        await activate(page.getByRole("link", { name: "출처 열기" }))
        await d.getByText(/컴포넌트의 메모리는 상태/).waitFor()
      },
      pagination: async (d) => {
        await activate(d.getByRole("link", { name: "다음 페이지" }))
        await d.getByText("2 / 12 페이지").waitFor()
      },
      "floating-toc": async (d) => {
        await activate(d.getByRole("link", { name: "사용 방법" }))
        const region = d.locator('[aria-label="문서"]')
        assert.ok(await region.evaluate((el) => el.scrollTop > 0))
      },
    }
    for (const [slug, run] of Object.entries(cases)) {
      await page.goto(site + "/components?component=" + slug, {
        waitUntil: "domcontentloaded",
      })
      const demo = page.locator('[data-ui-demo="' + slug + '"]')
      await demo
        .locator(".showcase-detail > :not([data-preview-loading])")
        .first()
        .waitFor()
      const start = page.url()
      const navigation = []
      const record = (frame) => {
        if (frame === page.mainFrame()) navigation.push(frame.url())
      }
      page.on("framenavigated", record)
      try {
        await run(demo)
        assert.equal(page.url(), start, slug)
        assert.deepEqual(navigation, [], slug)
        assert.equal(page.context().pages().length, 1, slug)
        const anchors = await demo
          .locator("a[href]")
          .evaluateAll((elements) =>
            elements.map((link) => link.getAttribute("href"))
          )
        assert.ok(
          anchors.every((href) => href.startsWith("#")),
          slug + " actual href: " + anchors.join(" ")
        )
      } finally {
        page.off("framenavigated", record)
      }
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log(
    "PASS 10 demo actions stay in place via keyboard and touch (20 flows)"
  )
} finally {
  await browser.close()
}
