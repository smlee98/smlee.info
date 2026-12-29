// Generate the committed summary from the local motion.mjs measurement artifacts.
import fs from "node:fs/promises"

const root = new URL("../../", import.meta.url)
const artifact = new URL(".omx/hero/finish/", root)
const catalog = JSON.parse(
  await fs.readFile(new URL(".omx/hero/survey/catalog.json", root), "utf8")
)

const actions = {
  activate: "활성화",
  hover: "호버",
  "press-cancel": "눌렀다 취소",
}
const modes = ["official", "local"]
function md(value) {
  return String(value)
    .replaceAll("|", "&#124;")
    .replace(/[\r\n]+/g, " ")
}

async function read(mode, slug) {
  try {
    const sample = JSON.parse(
      await fs.readFile(new URL(mode + "/" + slug + ".json", artifact), "utf8")
    )
    if (!sample.error && !Array.isArray(sample.events)) {
      return { ...sample, error: "이벤트 배열 없음: 불완전한 기록" }
    }
    return sample
  } catch (error) {
    return {
      error: error.code === "ENOENT" ? "측정 파일 없음" : "측정 파일 해석 실패",
    }
  }
}

function playState(sample) {
  return sample.error ? "실패" : sample.events.length ? "관측" : "미관측"
}

function category(reference, local) {
  const ref = playState(reference)
  const built = playState(local)
  if (ref === "실패" || built === "실패") return "실패 포함"
  return {
    "관측/관측": "양쪽",
    "관측/미관측": "공식만",
    "미관측/관측": "로컬만",
    "미관측/미관측": "미관측",
  }[ref + "/" + built]
}

function control(sample) {
  if (!sample.element) return "—"
  const radius = /e\+\d+px/.test(sample.radius) ? "pill" : sample.radius
  return [
    sample.element,
    actions[sample.action] ?? sample.action,
    typeof sample.height === "number" && sample.height
      ? `${sample.height}px 높이`
      : null,
    radius ? `R ${radius}` : null,
  ]
    .filter(Boolean)
    .map(md)
    .join(" · ")
}

function effects(sample) {
  if (sample.error) return "실패: " + md(sample.error)
  if (!sample.events.length) return "미관측"
  const groups = new Map()
  for (const event of sample.events) {
    const [target, rawProperty, duration] = event.split(":")
    const prop = rawProperty?.replace(
      /border-(top|bottom|left|right)-color/,
      "border-color"
    )
    const eventKey = target + "/" + prop
    if (!groups.has(eventKey)) groups.set(eventKey, new Set())
    groups.get(eventKey).add(/^\d+$/.test(duration) ? +duration : null)
  }
  // Bring non-decorative movement and named effects forward without dropping any groups silently.
  const ranked = [...groups].sort(([a], [b]) => order(a) - order(b))
  function order(key) {
    const prop = key.split("/")[1]
    if (
      /^ui-|^heroui-|WAAPI|offset|scroll|^height$|^width$|^left$|^translate$|^transform$|^rotate$|^scale$/.test(
        prop
      )
    )
      return 0
    return /color|shadow/.test(prop) ? 2 : 1
  }
  const text = ranked.slice(0, 6).map(([key, durations]) => {
    const values = [...durations]
      .filter((v) => v !== null)
      .sort((a, b) => a - b)
    const elapsed =
      values.length === 1
        ? `${values[0]}ms`
        : values.length > 1
          ? `${values[0]}–${values.at(-1)}ms`
          : "시간 미산출"
    return md(key + " " + elapsed)
  })
  if (groups.size > 6) text.push("외 " + (groups.size - 6) + "종")
  return text.join("; ")
}

const results = await Promise.all(
  catalog.map(async (item) => {
    const [reference, local] = await Promise.all(
      modes.map((mode) => read(mode, item.slug))
    )
    return { ...item, reference, local, bucket: category(reference, local) }
  })
)

const counts = ["양쪽", "미관측", "공식만", "로컬만", "실패 포함"]
const totals = [
  ["전체", results],
  ...["Free", "Pro"].map((tier) => [
    tier,
    results.filter((row) => row.tier === tier),
  ]),
].map(
  ([label, rows]) =>
    `| ${label} | ${rows.length} | ${counts.map((key) => rows.filter((row) => row.bucket === key).length).join(" | ")} |`
)
const failures = modes.map(
  (mode) =>
    `${mode === "official" ? "공식" : "로컬"} ${results.filter((row) => (mode === "official" ? row.reference : row.local).error).length}건`
)
const comparable = results.filter((row) => row.bucket !== "실패 포함")
const actionMismatch = comparable.filter(
  (row) => row.reference.action !== row.local.action
)
const labelMismatch = comparable.filter(
  (row) => row.reference.element !== row.local.element
)
const rows = results.map(
  (row) =>
    `| [${row.slug}](${row.url}) | ${row.tier} | ${control(row.reference)} | ${control(row.local)} | ${effects(row.reference)} | ${effects(row.local)} | ${row.bucket}${row.reference.action !== row.local.action && row.bucket !== "실패 포함" ? " · 다른 행동" : ""} |`
)
const report =
  `# 디자인 시스템 모션 관측 · HeroUI ↔ 로컬

` +
  `이 문서는 \`node design-system/scripts/motion-report.mjs\`가 생성해요. 원시 기록은 \`.omx/hero/finish/{official,local}/<slug>.json\`, 프레임은 \`<slug>-{0,1,2}.jpg\`에 남겨요. 다시 측정할 때는 안전한 동작만 보내는 \`design-system/scripts/motion.mjs\`의 공식/로컬 실행을 각각 먼저 완료하세요.

## 측정 결과

| 범위 | 항목 | 양쪽 관측 | 양쪽 미관측 | 공식만 | 로컬만 | 실패 포함 |
|---|---:|---:|---:|---:|---:|---:|
${totals.join("\n")}

측정 실패: ${failures.join(", ")}. 성공적으로 수집한 ${comparable.length}개 중 **행동이 다른 경우 ${actionMismatch.length}개**, 첫 대상의 data-slot/role/tag 표기가 다른 경우 ${labelMismatch.length}개예요. 태그나 이름이 다르더라도 같은 역할일 수 있고, 같은 이름이 같은 역할을 보장하지도 않아요. 이 수치는 **동일 동작이나 모션 일치 개수와 다릅니다.**

- Chromium 1440×940 라이트. 첫 가시 조작부를 기준으로 마우스 접근, 허용된 활성화 또는 누름 후 바깥에서 놓기를 진행했어요. 루트 안과 특정 오버레이의 Web Animations API를 rAF로 최대 2.5초 훑었어요. 프레임은 전/누름 약 65ms 또는 호버 약 95ms 후/놓고 약 350ms 후예요. 보통 최종 프레임 다음에 Escape를 보내므로 내려가는 장면은 이벤트에서만 관측될 수 있어요.
- **미관측은 정적이라는 뜻이 아니에요.** 즉시 변화, CSS 스크롤 타임라인, 직접 픽셀 조작, 캡처 전후에 끝난 전환 또는 다른 파트에 있는 모션은 이 시험에서 빠질 수 있어요. 같은 속성의 여러 관측값은 최소–최대로 요약했어요. 중간 취소/반전이 일어나면 실제 수집 시간이 원래 설정과 다르므로 이 범위를 사양으로 사용하지 마세요. ‘linear’는 일부 CSS 키프레임의 요약 값으로, 시간 함수 실측을 보장하지 않아요.
- 시각·모션 동등성을 판단하려면 동일 변형과 상태에서 포커스/키보드/터치/모션 줄이기/다크/역전까지 별도로 시험하세요. 여기의 수치는 최초 가시 예제 1개에만 해당해요. 표는 원시 이벤트 중 주요 속성 최대 여섯 그룹을 보이며 나머지 속성·easing은 JSON에 남아요.

## 비교 뒤 고친 부분과 해석

1. **측정 대상.** 처음에는 Avatar의 사각형 설정까지 측정했어요. 예제 설정 영역을 제외하고 관련 18종을 다시 확인했어요. Chat Tool 등은 양쪽 예제의 노출 상태와 첫 조작 대상이 달라요. 아래 목록에 있는 항목은 같은 파트를 지정해 추가 비교해야 해요.
2. **파일 트리.** 수정 전에는 로컬 하위 행이 즉시 나타났어요. 펼침 상태에 따라 아이콘 자체를 바꾸는 대신 회전시키고 새 행에만 진입 효과를 적용했어요. 재측정에서 회전 150ms, 하위 행 220ms를 확인했어요. 반면 Scroll Shadow는 가장자리 페이드가 양쪽에 보이지만 공식 타임라인의 시간을 산출하지 못해 속도를 비교하지 않았어요.
3. **패널.** Drawer 진입을 250ms에서 200ms로, Accordion 화살표를 200ms에서 250ms로 바꿨어요. Tabs 표시기의 250ms 전환은 공식 예제와 같은 cubic-bezier(0.32, 0.72, 0, 1) 곡선을 사용해요. Tooltip의 진입·퇴장 시간은 150ms·100ms였어요. 이벤트 시간이 같아도 모든 위치와 형태가 일치한다는 의미는 아니에요.

행동 불일치 슬러그: ${actionMismatch.map((row) => row.slug).join(", ") || "없음"}.

## 항목별 측정

| 컴포넌트 | 등급 | 공식 대상·행동 | 로컬 대상·행동 | 공식 속성·시간 | 로컬 속성·시간 | 판독 |
|---|---|---|---|---|---|---|
${rows.join("\n")}
`
await fs.writeFile(new URL("design-system/docs/motion/MOTION.md", root), report, "utf8")
console.log(`MOTION.md · ${results.length}개 · ${failures.join(" / ")}`)
