import { curves, rhythms } from "../state"
import { getGuideColors, type Theme } from "./palette"

export type GuideToken = {
  name: string
  label: string
  base: string
  value: string
  category: "색상" | "글자" | "간격과 형태" | "모션"
}

const rhythm = rhythms["1"]
const examples: GuideToken[] = [
  {
    category: "글자",
    name: "title-size",
    label: "화면 제목 크기",
    base: "font-18",
    value: "18px",
  },
  {
    category: "글자",
    name: "button-size",
    label: "버튼 글자 크기",
    base: "font-16",
    value: "16px",
  },
  {
    category: "글자",
    name: "body-size",
    label: "본문 설명 크기",
    base: "font-14",
    value: "14px",
  },
  {
    category: "간격과 형태",
    name: "button-gap",
    label: "버튼 사이 간격",
    base: "space-12",
    value: "12px",
  },
  {
    category: "간격과 형태",
    name: "button-radius",
    label: "버튼 모서리",
    base: "radius-14",
    value: "14px",
  },
  {
    category: "간격과 형태",
    name: "button-height-sm",
    label: "작은 버튼 면 높이",
    base: "size-36",
    value: "36px",
  },
  {
    category: "간격과 형태",
    name: "button-height-md",
    label: "중간 버튼 면 높이",
    base: "size-44",
    value: "44px",
  },
  {
    category: "간격과 형태",
    name: "button-height",
    label: "큰 버튼 면 높이",
    base: "size-56",
    value: "56px",
  },
  {
    category: "간격과 형태",
    name: "touch-target",
    label: "최소 조작 영역",
    base: "size-44",
    value: "44px",
  },
  {
    category: "모션",
    name: "press-ms",
    label: "버튼 누름 시간",
    base: "duration-" + rhythm.press,
    value: rhythm.press + "ms",
  },
  {
    category: "모션",
    name: "release-ms",
    label: "버튼 복원 시간",
    base: "duration-" + rhythm.release,
    value: rhythm.release + "ms",
  },
  {
    category: "모션",
    name: "scale",
    label: "누른 버튼의 크기 비율",
    base: "scale-96",
    value: "0.96",
  },
  {
    category: "모션",
    name: "switch-ms",
    label: "스위치 손잡이 이동 시간",
    base: "duration-400",
    value: "400ms",
  },
  {
    category: "모션",
    name: "switch-curve",
    label: "스위치 손잡이 이동 곡선",
    base: "curve-spring",
    value: curves["3"],
  },
]

export function getTokens(theme: Theme, contrast: boolean): GuideToken[] {
  return [
    ...getGuideColors(theme, contrast).map((token) => ({
      ...token,
      category: "색상" as const,
    })),
    ...examples,
  ]
}

export function searchTokens(
  tokens: GuideToken[],
  query: string
): GuideToken[] {
  const words = query.normalize("NFC").toLowerCase().trim().split(/\s+/)
  return tokens.filter(({ name, label, base, value, category }) => {
    const text = [category, label, name, "--" + name, base, "--" + base, value]
      .join(" ")
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
