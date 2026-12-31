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

export const catalog: Record<string, Definition> = {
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
