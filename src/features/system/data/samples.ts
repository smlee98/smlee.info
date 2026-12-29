// Each row points to one destination, even when the demo uses a different export.
// The floating S mark is a brand illustration, not an installable gallery item.
type Row = [id: string, slug: string, label: string, alias?: string]

function collection(scenario: string, rows: Row[]) {
  return rows.map(([id, slug, label, alias]) => ({
    scenario,
    id,
    slug,
    label,
    alias,
  }))
}

export const samples = [
  ...collection("scenario-motion", [
    ["BottomTab", "bottom-tab", "하단 내비게이션"],
    ["TextTyping", "text-typing", "한글 타이핑"],
    ["TextLineReveal", "text-reveal", "줄 단위 등장"],
    ["TextStagger", "text-reveal", "글자 단위 등장"],
    ["StreamingText", "streaming-text", "점진적 응답"],
    ["BannerSlide", "carousel", "배너 전환"],
    ["CardSlide", "carousel", "카드 전환"],
    ["StickyNavigation", "scroll-header", "스크롤 고정 제목"],
    ["ScrollProgress", "scroll-header", "읽기 진행률"],
    ["ScrollReveal", "scroll-reveal", "목록 행 등장"],
    ["MarqueeSlide", "marquee", "한 줄 마키"],
    ["MarqueeCross", "marquee", "교차 마키"],
    ["CardFlip", "flip-card", "양면 카드"],
    ["Tilt3D", "holo-card", "카드 기울기", "TiltCard"],
    ["EdgeGlow", "card", "외곽 빛"],
  ]),
  ...collection("scenario-feedback", [
    ["DotLoader", "loader", "점 세 개", "LoadingDots"],
    ["ButtonLoader", "button", "저장 대기"],
    ["RadialDotLoader", "loader", "방사형 로더", "OrbitLoader"],
    ["SpinnerLoader", "spinner", "회전 로더"],
    ["Skeleton", "skeleton", "한 번에 밝아지는 골격"],
    ["SearchLoader", "loader", "검색 로더"],
    ["ThinkingIndicator", "thinking-indicator", "궤도형 대기 표시"],
    ["ProgressBar", "progress-bar", "단계별 진행"],
    ["ProgressOval", "progress-circle", "원형 진행률"],
    ["BookmarkClick", "bookmark-button", "북마크 반응"],
    ["LikeClick", "toggle-button", "좋아요 반응", "ReactionMark"],
    ["GoodClick", "toggle-button", "추천 반응"],
    ["ClickCountUp", "emoji-reaction-button", "공감 수 변경"],
    ["CheckRing", "check-result", "원형 체크"],
    ["CheckPop", "check-result", "팝 체크"],
    ["NumberCountUp", "number-value", "숫자 증가", "CountUp"],
    ["NumberRoll", "number-value", "수량 증감"],
    ["NumberSlot", "number-value", "숫자 슬롯"],
  ]),
]

export const promoted = new Set([
  "bottom-tab",
  "text-typing",
  "text-reveal",
  "streaming-text",
  "scroll-header",
  "scroll-reveal",
  "marquee",
  "flip-card",
  "check-result",
])

// Keep both direct URLs and registry blocks, without a second pair of cards.
export const numberExamples = [
  { slug: "number-field", owner: "number-value", label: "예산 입력" },
  { slug: "number-stepper", owner: "number-roll", label: "수량 변경" },
]
