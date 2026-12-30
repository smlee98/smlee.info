import { searchMatches } from "@/features/system/search/search"

import catalog from "./catalog.json"
import {
  collectionOf,
  collections,
  ownerOf,
  screens,
  workflows,
} from "./collections"
import { docs } from "./documents"
import { samples } from "./samples"
import { patterns } from "./showcase"

export { ownerOf }
const aliases: Record<string, string> = {
  button: "저장 버튼 단추",
  "copy-button": "문구 복사",
  "bookmark-button": "즐겨찾기",
  "radio-group": "배송 방법 라디오 그룹",
  switch: "알림 스위치 스위치",
  slider: "밝기 조절 슬라이더",
  "number-field": "숫자 입력",
  "number-stepper": "숫자 스테퍼",
  select: "알림 주기 셀렉트",
  "combo-box": "직접 입력과 추천 콤보박스",
  "tag-group": "태그 정리 태그 그룹",
  "color-picker": "색상 선택 컬러 피커",
  "color-area": "색상 영역 색상판",
  calendar: "날짜 선택 캘린더 달력",
  "time-field": "알림 시간 시간 입력",
  "bottom-tab": "하단 내비게이션 바텀 탭 하단 탭",
  segment: "기간 전환 세그먼트",
  modal: "프로필 편집 모달",
  sheet: "하단 시트 바텀 시트",
  tooltip: "도구 설명 툴팁",
  toast: "보관 알림 토스트",
  "progress-bar": "전송 진행률 프로그레스",
  "progress-ring": "진행률 조절",
  avatar: "프로필 아바타",
  badge: "알림 개수 배지",
  "number-roll": "숫자 전환",
  "data-grid": "출시 전 점검 데이터 그리드",
  "pie-chart": "구성 비율 원형 차트",
  "github-contributions": "기여 기록",
  "thinking-indicator": "답변 준비",
  "app-layout": "앱 구조 앱 레이아웃",
  "middle-truncation": "가운데 말줄임",
  "chevrons-up-down-icon": "펼침 아이콘",
  "icon-swap": "테마 아이콘",
  "text-flip": "문구 전환",
  "dot-grid-spotlight": "빛을 따라가는 점",
  haptic: "진동 피드백",
}

type Source = { slug: string; title: string; name: string; keywords: string }
const lookup = new Map<string, Source>()
function add(source: Source) {
  const { slug } = source
  const keywords = [
    source.keywords,
    aliases[slug],
    ...samples
      .filter((sample) => sample.slug === slug)
      .flatMap((sample) => [sample.id, sample.label, sample.alias]),
  ]
    .filter(Boolean)
    .join(" ")
  lookup.set(slug, { ...source, keywords })
}
for (const item of catalog) add(item)
for (const item of patterns.blocks) add(item)
for (const [slug, name] of Object.entries(docs))
  add({ slug, name, title: name, keywords: "" })
for (const [slug, title] of [
  ["scenario-dashboard", "프로젝트 대시보드"],
  ["scenario-assistant", "AI 어시스턴트"],
])
  add({ slug, title, name: title, keywords: "" })
export function sourceOf(slug: string) {
  const source = lookup.get(slug)
  if (!source) throw Error("Unknown example " + slug)
  return source
}
export const exampleGroups = collections
  .filter((x) => x.examples.length)
  .map((x) => [x.slug, x.examples] as const)
export const examplesOf = (slug: string) =>
  (collectionOf(slug)?.slug === slug
    ? (collectionOf(slug)?.examples ?? [])
    : []
  ).map(sourceOf)
export function owningBlock(slug: string) {
  const parent = ownerOf(slug)
  return parent?.startsWith("block-")
    ? patterns.blocks.find((item) => item.slug === parent)
    : undefined
}
export function matchingBlocks(query: string) {
  if (!query) return []
  const related = [...workflows, ...screens].flatMap((entry) =>
    examplesOf(entry.slug).filter((x) => !x.slug.startsWith("block-"))
  )
  const hits = searchMatches(related, query, (x) => [x.keywords]).map(
    (x) => x.item
  )
  return patterns.blocks.flatMap((block) => {
    const examples = hits.filter((x) => ownerOf(x.slug) === block.slug)
    return examples.length ? [{ block, examples }] : []
  })
}
