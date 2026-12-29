import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://localhost:3000"
const output = ".omx/block-review"
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const button = (root, name) => root.getByRole("button", { name, exact: true })

async function flow(width, colorScheme) {
  const compact = width < 500
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme,
    isMobile: compact,
    hasTouch: compact,
    reducedMotion: compact ? "reduce" : "no-preference",
  })
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("request", (r) => {
    if (
      !["GET", "HEAD", "OPTIONS"].includes(r.method()) &&
      !r.url().startsWith(site + "/__nextjs")
    )
      errors.push(r.method() + " " + r.url())
  })
  page.setDefaultTimeout(15000)
  const activate = (locator) => (compact ? locator.tap() : locator.click())
  const shot = (locator, tag) =>
    locator.screenshot({
      path: output + "/nav-" + tag + "-" + width + ".png",
      animations: "disabled",
    })
  async function open(name) {
    await page.goto(site + "/components/blocks?component=block-" + name, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    })
    const panel = page.locator('[data-block-preview="' + name + '"]')
    await panel.waitFor()
    await panel.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    return panel
  }
  async function fit(panel) {
    assert.ok(
      await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      "Block content overflow"
    )
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1
      ),
      "Page overflow"
    )
  }
  const sidebar = await open("sidebar")
  if (compact) {
    const opener = button(sidebar, "사이드바 열기")
    await activate(opener)
    const dialog = page.getByRole("dialog", { name: "Studio 탐색" })
    await shot(dialog, "drawer")
    await activate(button(dialog, "문서"))
    await dialog.waitFor({ state: "hidden" })
    await opener.and(page.locator(":focus")).waitFor()
    await activate(opener)
    assert.equal(
      await button(dialog, "문서").getAttribute("aria-current"),
      "page"
    )
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "hidden" })
  } else {
    const group = button(sidebar, "팀 리소스")
    await activate(group)
    assert.equal(await group.getAttribute("aria-expanded"), "false")
    assert.equal(await button(sidebar, "멤버").count(), 0)
    await activate(group)
    await activate(button(sidebar, "사이드바 접기"))
    const rail = sidebar.locator('[data-rail="collapsed"]')
    const choice = button(rail, "문서")
    await choice.hover()
    await page.getByRole("tooltip", { name: "문서" }).waitFor()
    const bounds = await choice.boundingBox()
    const icon = await choice.locator("svg").boundingBox()
    assert.ok(
      Math.abs(bounds.x + bounds.width / 2 - (icon.x + icon.width / 2)) < 1,
      "Collapsed sidebar icon should stay centered"
    )
    await activate(choice)
    assert.equal(await choice.getAttribute("aria-current"), "page")
    await shot(sidebar, "collapsed")
    await activate(button(sidebar, "사이드바 펼치기"))
    assert.equal(
      await button(sidebar, "문서").getAttribute("aria-current"),
      "page"
    )
  }
  await sidebar.getByRole("heading", { name: "문서", exact: true }).waitFor()
  await shot(sidebar, "sidebar")
  await fit(sidebar)

  const switcher = await open("workspace-switcher")
  const switchButton = button(switcher, "작업실 선택")
  await activate(switchButton)
  const popup = page.getByRole("dialog", { name: "작업실 선택" })
  const search = popup.getByRole("searchbox", { name: "작업실 검색" })
  await search.and(page.locator(":focus")).waitFor()
  await search.fill("없는 이름")
  await popup.getByRole("status").getByText("검색 결과가 없어요.").waitFor()
  await search.fill("")
  await shot(popup, "switcher-popup")
  await search.fill("디자인")
  if (compact)
    await activate(popup.getByRole("option", { name: "디자인팀", exact: true }))
  else {
    await search.press("ArrowDown")
    const list = popup.getByRole("listbox")
    await list.and(page.locator(":focus")).waitFor()
    await list.press("Enter")
  }
  await popup.waitFor({ state: "hidden" })
  await switchButton.and(page.locator(":focus")).getByText("디자인팀").waitFor()
  await switcher.getByRole("status").getByText("팀원 4명").waitFor()
  await shot(switcher, "switcher")
  await fit(switcher)

  const quick = await open("quick-command")
  const command = button(quick, "명령 찾기")
  const dialog = page.getByRole("dialog", { name: "빠른 명령" })
  if (compact) await activate(command)
  else {
    await page.locator("body").press("Alt+k")
    assert.equal(await dialog.count(), 0)
    await command.focus()
    await command.press("Alt+k")
  }
  const query = dialog.getByPlaceholder("명령 또는 페이지 이름")
  await query.fill("찾을 수 없는 명령")
  await dialog.getByText("일치하는 명령이 없어요.").waitFor()
  await query.fill("초안")
  await shot(dialog, "command-dialog")
  if (compact)
    await activate(dialog.getByRole("option", { name: "새 초안 만들기" }))
  else await query.press("Enter")
  await dialog.waitFor({ state: "hidden" })
  await command.and(page.locator(":focus")).waitFor()
  await quick
    .getByRole("status")
    .getByText("새 초안을 작성하는 화면이에요.")
    .waitFor()
  await shot(quick, "command")
  await fit(quick)

  const crumbs = await open("breadcrumbs")
  const route = crumbs.getByRole("navigation", { name: "폴더 경로" })
  await shot(crumbs, "initial-path")
  if (compact) {
    await activate(button(route, "중간 경로 펼치기"))
    const menu = page.getByRole("menu")
    await shot(menu, "path-menu")
    await activate(menu.getByRole("menuitem", { name: "프로젝트" }))
    await crumbs
      .getByRole("heading", { name: "프로젝트", exact: true })
      .and(page.locator(":focus"))
      .waitFor()
  } else {
    await activate(button(route, "프로젝트"))
    await crumbs
      .getByRole("heading", { name: "프로젝트", exact: true })
      .and(page.locator(":focus"))
      .waitFor()
  }
  await activate(
    button(crumbs.getByRole("list", { name: "폴더 내용" }), "디자인 시스템")
  )
  await route.getByText("디자인 시스템", { exact: true }).waitFor()
  await activate(button(route, "작업실"))
  await crumbs.getByRole("heading", { name: "작업실", exact: true }).waitFor()
  await shot(crumbs, "breadcrumbs")
  await fit(crumbs)

  const sections = await open("section-nav")
  if (compact) await activate(button(sections, "알림 · 읽지 않은 알림 2개"))
  else {
    await sections.getByRole("tab", { name: "개요", exact: true }).press("End")
    await sections
      .getByRole("tab", { name: "알림 · 읽지 않은 알림 2개" })
      .and(page.locator(":focus"))
      .waitFor()
  }
  await sections.getByRole("heading", { name: "작업실 알림" }).waitFor()
  await shot(sections, "unread")
  const markRead = button(sections, "모두 읽기")
  if (compact) await markRead.tap()
  else await markRead.press("Enter")
  await sections.getByRole("status").and(page.locator(":focus")).waitFor()
  assert.equal(await markRead.isDisabled(), true)
  if (compact)
    assert.equal(
      await button(sections, "알림").getAttribute("aria-current"),
      "page"
    )
  else
    assert.equal(
      await sections
        .getByRole("tab", { name: "알림", exact: true })
        .getAttribute("aria-selected"),
      "true"
    )
  await sections
    .getByRole("status")
    .getByText("알림을 모두 읽었어요.")
    .waitFor()
  await shot(sections, "sections")
  await fit(sections)
  assert.deepEqual(errors, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "sidebar/dialog, workspace search and selection, scoped shortcut, path focus, responsive sections"
  )
  await page.close()
}

try {
  await mkdir(output, { recursive: true })
  await flow(1440, "light")
  await flow(320, "dark")
} finally {
  await browser.close()
}
