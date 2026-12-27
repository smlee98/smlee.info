export type Values = Record<string, string>
export type Field = {
  key: string
  label: string
  initial: string
  options?: [string, string][]
  maxLength?: number
  range?: [number, number]
}
export const categories = [
  "전체",
  "인터랙션",
  "텍스트",
  "피드백",
  "시각화",
] as const
type Definition = {
  category: (typeof categories)[number]
  keywords: string
  fields: Field[]
  /** Short labels for the subset edited in the gallery. Single-field demos use their full setting. */
  quick?: Record<string, string>
}
function choices(
  key: string,
  label: string,
  initial: string,
  options: [string, string][]
): Field {
  return { key, label, initial, options }
}
function numbers(
  key: string,
  label: string,
  initial: string,
  options: string[],
  unit: string
) {
  return choices(
    key,
    label,
    initial,
    options.map((n) => [n, n + unit])
  )
}
const color = choices("color", "강조 색상", "#3182f6", [
  ["#3182f6", "파랑"],
  ["#9664fa", "보라"],
  ["#05a77d", "초록"],
  ["#f15c67", "코랄"],
])

const waitingMessage = "답변을 준비하고 있어요"

// Show a custom label as it is edited, even before playback.
export function thinkingPrompt(label: string) {
  return label === waitingMessage ? "다음 회의는 언제예요?" : label
}

export const catalog: Record<string, Definition> = {
  "text-flip": {
    category: "텍스트",
    quick: { words: "문구", interval: "간격" },
    keywords: "글자 문구 전환 플립 타이포",
    fields: [
      {
        key: "words",
        label: "문구 (쉼표로 구분)",
        initial: "안녕하세요,반가워요,Hello",
        maxLength: 60,
      },
      numbers("interval", "전환 간격", "2", ["1", "2", "3", "5"], "초"),
    ],
  },
  "icon-swap": {
    category: "인터랙션",
    keywords: "아이콘 전환 해 달 테마",
    fields: [
      choices("icon", "아이콘", "sun", [
        ["sun", "해"],
        ["moon", "달"],
        ["monitor", "모니터"],
      ]),
    ],
  },
  "dot-grid-spotlight": {
    category: "시각화",
    quick: { spacing: "간격", radius: "반경" },
    keywords: "점 배경 마우스 도트 그리드 커서",
    fields: [
      numbers("spacing", "점 간격", "14", ["10", "14", "18", "22"], "px"),
      numbers("radius", "반응 반경", "108", ["60", "84", "108", "144"], "px"),
      numbers("size", "점 크기", "1.5", ["1", "1.5", "2", "2.5"], "px"),
    ],
  },
  "number-roll": {
    category: "텍스트",
    quick: { step: "단위", duration: "시간" },
    keywords: "숫자 카운터 증가 롤링 수량",
    fields: [
      {
        key: "count",
        label: "숫자",
        initial: "1299",
        range: [-999999, 999999],
      },
      numbers("step", "변경 단위", "1", ["1", "10", "100", "1000"], ""),
      numbers("duration", "전환 시간", "0.4", ["0.2", "0.4", "0.8"], "초"),
    ],
  },
  "thinking-indicator": {
    category: "피드백",
    quick: { label: "문구", speed: "속도" },
    keywords: "AI 생각 대기 로딩 인디케이터",
    fields: [
      {
        key: "label",
        label: "안내 문구",
        initial: waitingMessage,
        maxLength: 40,
      },
      numbers("speed", "속도", "1", ["0.5", "1", "1.5", "2"], "배"),
    ],
  },
  "bookmark-button": {
    category: "인터랙션",
    quick: { pressed: "저장 상태" },
    keywords: "북마크 저장 즐겨찾기 버튼",
    fields: [
      color,
      choices("pressed", "저장 상태", "true", [
        ["true", "저장됨"],
        ["false", "저장 안 함"],
      ]),
    ],
  },
  "copy-button": {
    category: "피드백",
    quick: { text: "문구" },
    keywords: "복사 버튼 클립보드",
    fields: [
      {
        key: "text",
        label: "복사할 문구",
        initial: "안녕하세요!",
        maxLength: 100,
      },
    ],
  },
  "progress-ring": {
    category: "시각화",
    quick: { size: "크기" },
    keywords: "진행률 로딩 원형 프로그레스 링 퍼센트",
    fields: [
      color,
      numbers("size", "크기", "88", ["64", "88", "104"], "px"),
      { key: "percent", label: "진행률 (%)", initial: "72", range: [0, 100] },
    ],
  },
  "middle-truncation": {
    category: "텍스트",
    quick: { width: "너비", ellipsis: "기호" },
    keywords: "말줄임 생략 줄임표",
    fields: [
      numbers("width", "너비", "80", ["40", "60", "80", "100"], "%"),
      choices("ellipsis", "생략 기호", "…", [
        ["…", "…"],
        ["...", "..."],
        [" ··· ", "···"],
      ]),
    ],
  },
  "chevrons-up-down-icon": {
    category: "인터랙션",
    keywords: "펼치기 접기 셰브런 화살표",
    fields: [
      numbers(
        "duration",
        "전환 시간",
        "0.3",
        ["0.15", "0.3", "0.6", "1"],
        "초"
      ),
    ],
  },
  haptic: {
    category: "피드백",
    keywords: "햅틱 진동 터치",
    fields: [
      choices("pattern", "진동 패턴", "light", [
        ["light", "짧게"],
        ["double", "두 번"],
        ["long", "길게"],
      ]),
    ],
  },
  "github-contributions": {
    category: "시각화",
    keywords: "그래프 깃허브 잔디 기여도",
    fields: [
      choices("theme", "테마", "default", [
        ["default", "기본"],
        ["winter", "겨울"],
        ["halloween", "핼러윈"],
      ]),
    ],
  },
}

export function quickFields(slug: string) {
  const { fields, quick } = catalog[slug]
  return quick ? fields.filter(({ key }) => quick[key]) : fields
}

export function settings(slug: string, input: Values = {}): Values {
  return Object.fromEntries(
    (catalog[slug]?.fields ?? []).map(
      ({ key, initial, options, maxLength, range }) => {
        const value = input[key]
        if (
          !value?.trim() ||
          (options && !options.some(([id]) => id === value))
        )
          return [key, initial]
        if (range) {
          const number = Math.round(Number(value))
          return [
            key,
            Number.isFinite(number)
              ? String(Math.max(range[0], Math.min(range[1], number)))
              : initial,
          ]
        }
        return [key, value.slice(0, maxLength)]
      }
    )
  )
}
export function wordsFor(text: string) {
  const items = text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
  return items.length ? items : ["안녕하세요"]
}
export type Entry = { slug: string; title: string; isNew?: boolean }
export function matches(
  { slug, title }: Entry,
  category: string,
  query: string
) {
  const item = catalog[slug]
  if (category !== "전체" && category !== item?.category) return false
  const haystack = [title, slug, item?.keywords, item?.category]
    .join(" ")
    .toLowerCase()
    .replace(/[\s-]/g, "")
  return haystack.includes(query.toLowerCase().replace(/[\s-]/g, ""))
}

// Share finite options and bounded numbers only. Free-form copy stays on the device.
function shareFields(slug: string) {
  return (catalog[slug]?.fields ?? []).filter(
    (f) => f.key !== "color" && (f.range || f.options)
  )
}
export function encodeDraft(slug: string, values: Values) {
  const changed = shareFields(slug).flatMap(({ key, initial, options }) => {
    const value = values[key]
    if (!value || value === initial) return []
    return [
      key + "-" + (options ? options.findIndex(([v]) => v === value) : value),
    ]
  })
  return changed.length ? ["1", slug, ...changed].join(".") : ""
}
export function decodeDraft(slug: string, encoded: string) {
  const result: Values = {}
  if (!encoded.startsWith("1." + slug + ".") || encoded.length > 180)
    return result
  const parts = encoded.split(".").slice(2)
  for (const { key, options } of shareFields(slug)) {
    const value = parts
      .find((part) => part.startsWith(key + "-"))
      ?.slice(key.length + 1)
    if (value && /^-?\d+$/.test(value))
      result[key] = options ? (options[Number(value)]?.[0] ?? "") : value
  }
  return settings(slug, result)
}
