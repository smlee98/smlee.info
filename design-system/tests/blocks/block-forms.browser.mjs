import assert from "node:assert/strict"
import { mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const { chromium } = createRequire(
  new URL("../../../apps/brand-film/package.json", import.meta.url)
)("playwright-core")
const site = process.env.SITE_URL ?? "http://localhost:3000"
const dir = ".omx/block-forms"
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ??
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
})
const btn = (view, name) => view.getByRole("button", { name, exact: true })
async function suite(width, colorScheme) {
  const mobile = width < 500
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    colorScheme,
    reducedMotion: mobile ? "reduce" : "no-preference",
    isMobile: mobile,
    hasTouch: mobile,
  })
  const errors = []
  const writes = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => {
    if (
      ["POST", "PUT", "PATCH", "DELETE"].includes(r.method()) &&
      !r.url().startsWith(site + "/__nextjs")
    )
      writes.push(r.url())
  })
  page.setDefaultTimeout(14000)
  const activate = (locator) => (mobile ? locator.tap() : locator.click())
  const open = async (slug) => {
    await page.goto(site + "/components/blocks?component=block-" + slug, {
      waitUntil: "domcontentloaded",
    })
    const panel = page.locator('[data-block-preview="' + slug + '"]')
    await panel.waitFor()
    await assertLayout(panel)
    return panel
  }
  async function assertLayout(panel) {
    assert.ok(
      await panel.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          document.documentElement.scrollWidth <= innerWidth + 1
      ),
      await panel.getAttribute("data-block-preview")
    )
  }
  async function shot(panel, name) {
    await assertLayout(panel)
    await panel.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    )
    await panel.screenshot({
      path: dir + "/" + name + "-" + width + ".png",
      animations: "disabled",
    })
  }
  async function focus(locator) {
    await locator.and(page.locator(":focus")).waitFor()
  }

  const address = await open("address")
  await activate(btn(address, "배송지 확인"))
  await address.getByRole("alert").waitFor()
  const query = address.getByRole("combobox", {
    name: "주소",
    exact: true,
  })
  await focus(query)
  await query.fill("연무장")
  await query.press("ArrowDown")
  await query.press("Enter")
  await address.getByText("04782", { exact: true }).waitFor()
  await address.getByLabel("상세 주소").fill("302호")
  await activate(btn(address, "배송지 확인"))
  await focus(address.getByRole("heading", { name: "주소를 확인했어요" }))
  await activate(btn(address, "주소 수정하기"))
  await activate(btn(address, "주소 직접 입력"))
  const postal = address.getByLabel("우편번호")
  await focus(postal)
  await postal.fill("1")
  await activate(btn(address, "배송지 확인"))
  await focus(postal)
  await postal.fill("04001")
  await address.getByLabel("도로명 주소").fill("서울 마포구 월드컵북로 21")
  await shot(address, "address")
  await activate(btn(address, "배송지 확인"))
  await address.getByText("04001 · 302호").waitFor()

  const booking = await open("booking")
  assert.equal(await btn(booking, "시간 확정하기").isDisabled(), true)
  await booking.locator('[data-day="2027-01-12"]').press("ArrowRight")
  await booking.locator('[data-day="2027-01-13"]').press("Enter")
  await booking.getByRole("heading", { name: /1월 13일/ }).waitFor()
  assert.equal(
    await booking.getByRole("radio", { name: "10:00 마감" }).isDisabled(),
    true
  )
  await activate(booking.getByRole("radio", { name: "11:30", exact: true }))
  await shot(booking, "booking")
  await activate(btn(booking, "시간 확정하기"))
  await focus(booking.getByRole("heading", { name: "예약 시간을 선택했어요" }))
  await activate(btn(booking, "다시 선택"))
  await booking.getByRole("heading", { name: "팀 킥오프 예약" }).waitFor()

  const files = await open("file-submit")
  await files.locator('input[type="file"]').setInputFiles({
    name: "wrong.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("demo"),
  })
  await files.getByText(/지원하지 않는 파일 형식/).waitFor()
  await files.locator('input[type="file"]').setInputFiles({
    name: "big.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.alloc(5_000_001),
  })
  await files.getByText(/파일 크기 제한을 초과/).waitFor()
  await activate(btn(files, "예시 파일 추가"))
  await activate(btn(files, "제출하기"))
  await files.getByText("제출하지 못했어요").waitFor()
  await files.getByText("2개 중 1개 완료").waitFor()
  await shot(files, "file-submit")
  await activate(btn(files, "일정표.pdf 다시 제출"))
  await activate(btn(files, "일정표.pdf 취소"))
  await files.getByText("제출 취소됨").waitFor()
  await activate(btn(files, "일정표.pdf 다시 제출"))
  await files.getByText("2개 중 2개 완료").waitFor()

  const application = await open("application")
  await activate(btn(application, "다음"))
  await focus(application.getByLabel("이름"))
  await application.getByLabel("이름").fill("김서아")
  await application.getByLabel("이메일").fill("seoa@example.com")
  await activate(btn(application, "다음"))
  const purpose = application.getByRole("textbox", { name: /참여 목적/ })
  await purpose.fill("팀의 디자인 시스템을 개선하고 싶어요.")
  await activate(btn(application, "다음"))
  await shot(application, "application")
  await activate(btn(application, "기본 정보 수정"))
  assert.equal(
    await application.getByLabel("이메일").inputValue(),
    "seoa@example.com"
  )
  await activate(btn(application, "다시 확인하기"))
  await application
    .getByText("팀의 디자인 시스템을 개선하고 싶어요.", { exact: true })
    .waitFor()
  await activate(btn(application, "참여 목적 수정"))
  assert.match(await purpose.inputValue(), /디자인 시스템/)
  await activate(btn(application, "다시 확인하기"))
  await activate(btn(application, "신청하기"))
  await focus(
    application.getByRole("heading", { name: "신청서 확인을 마쳤어요" })
  )

  const conditions = await open("conditions")
  await activate(btn(conditions, "조건 추가"))
  const count = conditions.getByRole("spinbutton", { name: "조건 2 값" })
  await focus(count)
  await activate(btn(conditions, "조건 적용"))
  await focus(count)
  await conditions.getByRole("alert").waitFor()
  await count.fill("15")
  await activate(conditions.getByRole("combobox", { name: "조건 2 지표" }))
  await activate(page.getByRole("option", { name: "가입자", exact: true }))
  await activate(conditions.getByRole("combobox", { name: "조건 2 비교" }))
  await activate(page.getByRole("option", { name: "이하", exact: true }))
  await activate(btn(conditions, "조건 적용"))
  await conditions.getByText("가입자 15 이하", { exact: true }).waitFor()
  await shot(conditions, "conditions")
  await activate(btn(conditions, "2번 조건 삭제"))
  await count.waitFor({ state: "detached" })
  await activate(btn(conditions, "1번 조건 삭제"))
  await activate(btn(conditions, "필터 해제"))
  await conditions.getByText("전체 기록을 표시해요.").waitFor()
  assert.deepEqual(errors, [])
  assert.deepEqual(writes, [])
  console.log(
    "PASS",
    width,
    colorScheme,
    "address keyboard/manual, booking disabled slots, files validation/cancel/retry, application back-edit, conditions validation/removal"
  )
  await page.close()
}
try {
  await suite(1440, "light")
  await suite(320, "dark")
} finally {
  await browser.close()
}
