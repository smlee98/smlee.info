import {
  catalog as playground,
  type Entry,
} from "@/features/playground/catalog"

import catalog from "./catalog.json"
import { numberExamples, samples } from "./samples"

export const groups = [
  "버튼",
  "폼",
  "날짜와 시간",
  "탐색",
  "오버레이",
  "컬렉션",
  "컨트롤",
  "피드백",
  "레이아웃",
  "미디어",
  "선택",
  "타이포그래피",
  "데이터 표시",
  "차트",
  "AI",
  "색상",
  "유틸리티",
  "음성",
] as const

// URLs stay stable when display labels change. Accept old, already decoded links too.
const groupKeys = new Map(
  Object.entries({
    버튼: "buttons",
    폼: "forms",
    "날짜와 시간": "date-time",
    탐색: "navigation",
    오버레이: "overlays",
    컬렉션: "collections",
    컨트롤: "controls",
    피드백: "feedback",
    레이아웃: "layout",
    미디어: "media",
    선택: "selection",
    타이포그래피: "typography",
    "데이터 표시": "data-display",
    차트: "charts",
    AI: "ai",
    색상: "colors",
    유틸리티: "utilities",
    음성: "voice",
    분석: "analytics",
    인증: "auth",
    설정: "settings",
    "데이터 관리": "data-management",
    프로필: "profile",
    시작하기: "onboarding",
    입력: "input",
    업무: "work",
    소통: "communication",
    결제: "billing",
  })
)

export function groupKey(group: string) {
  return groupKeys.get(group) ?? null
}

export function resolveGroup(categories: readonly string[], value: string) {
  return (
    categories.find((label) => label === value || groupKey(label) === value) ??
    ""
  )
}

type Extra = [
  group: (typeof groups)[number],
  title: string,
  frame: string,
  behavior: string,
  verify: string,
]
const extras: Record<string, Extra> = {
  "text-flip": [
    "타이포그래피",
    "문구 전환",
    "single",
    "피드백",
    "문구를 바꾸고 재생과 정지를 전환한다",
  ],
  "icon-swap": [
    "미디어",
    "테마 아이콘",
    "single",
    "선택",
    "해·달·모니터를 순서대로 바꾼다",
  ],
  "dot-grid-spotlight": [
    "유틸리티",
    "빛을 따라가는 점",
    "scene",
    "장면",
    "누른 위치로 밝은 점이 이동한다",
  ],
  "number-roll": [
    "피드백",
    "숫자 전환",
    "group",
    "수치",
    "단위를 바꾸고 숫자를 증감한다",
  ],
  "thinking-indicator": [
    "AI",
    "답변 준비",
    "single",
    "피드백",
    "진행 문구를 바꾸고 재생한다",
  ],
  "bookmark-button": [
    "버튼",
    "즐겨찾기",
    "single",
    "선택",
    "저장 상태와 강조 색을 확인한다",
  ],
  "copy-button": [
    "버튼",
    "문구 복사",
    "group",
    "행동",
    "편집한 문구가 복사된다",
  ],
  "progress-ring": [
    "피드백",
    "진행률 조절",
    "single",
    "수치",
    "슬라이더와 중앙 수치를 맞춘다",
  ],
  "middle-truncation": [
    "타이포그래피",
    "가운데 말줄임",
    "single",
    "설명",
    "너비를 줄여 확장자가 보이는지 확인한다",
  ],
  "chevrons-up-down-icon": [
    "미디어",
    "펼침 아이콘",
    "single",
    "행동",
    "열고 닫는 방향과 속도를 확인한다",
  ],
  haptic: [
    "피드백",
    "진동 피드백",
    "single",
    "행동",
    "사용자 조작 후 지원 여부를 확인한다",
  ],
  "github-contributions": [
    "차트",
    "기여 기록",
    "scene",
    "수치",
    "테마를 바꿔 날짜 셀의 농도를 비교한다",
  ],
}

function extra({ title, slug }: Entry) {
  const [group, caption, frame, behavior, verify] = extras[slug] ?? [
    "유틸리티",
    title,
    "single",
    "행동",
    "예제 조작",
  ]
  return {
    kind: "playground" as const,
    slug,
    name: title.replaceAll(" ", ""),
    group,
    keywords: playground[slug]?.keywords ?? "",
    title: caption,
    frame,
    behavior,
    verify,
    playback:
      slug === "text-flip" || slug === "thinking-indicator"
        ? "while-active"
        : "interactive",
  }
}

export function normalize(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s_-]/g, "")
}

const searchAliases = new Map<string, string[]>()
for (const { id, slug, label, alias } of samples) {
  const terms = searchAliases.get(slug) ?? []
  terms.push(normalize(id), normalize(label))
  if (alias) terms.push(normalize(alias))
  searchAliases.set(slug, terms)
}

for (const { slug, owner } of numberExamples) {
  const item = catalog.find((row) => row.slug === slug)
  if (!item) continue
  searchAliases.set(owner, [
    ...(searchAliases.get(owner) ?? []),
    normalize(item.name),
    normalize(item.title),
    normalize(item.keywords),
  ])
}

const visibleCatalog = catalog
  .filter((item) => !numberExamples.some((entry) => entry.slug === item.slug))
  .map((item) => ({ ...item, kind: "system" as const }))

export function groupComponents(
  entries: Entry[],
  filter: string,
  search: string
) {
  const query = normalize(search)
  // Prefer a direct slug match over an identically named sample.
  const items = [...visibleCatalog, ...entries.map(extra)].sort(
    (a, b) =>
      (query
        ? Number(normalize(b.slug) === query) -
          Number(normalize(a.slug) === query)
        : 0) || a.name.localeCompare(b.name, "en")
  )
  return groups
    .filter((g) => !filter || g === filter)
    .map((group) => ({
      group,
      items: items.filter(
        (item) =>
          item.group === group &&
          ([item.name, item.slug, item.keywords, item.title, group].some((s) =>
            normalize(s).includes(query)
          ) ||
            searchAliases.get(item.slug)?.some((term) => term.includes(query)))
      ),
    }))
    .filter((section) => section.items.length)
}

const opening = ["button", "switch", "tabs", "number-roll", "input", "toast"]

// Only the unfiltered index is curated. Category and search results retain their own taxonomy.
export function showcaseSections(
  sections: ReturnType<typeof groupComponents>,
  filter: string,
  search: string
) {
  if (filter) return sections.filter(({ group }) => group === filter)
  if (normalize(search)) return sections
  const byId = new Map(
    sections.flatMap(({ items }) =>
      items.map((item) => [item.slug, item] as const)
    )
  )
  const highlights = opening.flatMap((id) => byId.get(id) ?? [])
  return [
    { group: "주요 컴포넌트", items: highlights },
    ...sections
      .map(({ group, items }) => ({
        group,
        items: items.filter((item) => !opening.includes(item.slug)),
      }))
      .filter(({ items }) => items.length),
  ]
}
