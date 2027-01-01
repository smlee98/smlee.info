import { curves, rhythms } from "../state"
import { getGuideColors, getPalette, type Theme } from "./palette"

export type GuideToken = {
  name: string
  variable?: string
  label: string
  base: string
  value: string
  category: "색상" | "상태 색상" | "글자" | "간격과 형태" | "모션"
}

const variables: Record<string, string> = {
  background: "paper",
  surface: "soft",
  border: "rail",
  text: "ink",
  "text-secondary": "muted",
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
    label: "보조 설명 글자 크기",
    base: "font-14",
    value: "14px",
  },
  {
    category: "글자",
    name: "button-size-md",
    label: "중간 버튼 글자 크기",
    base: "font-15",
    value: "15px",
  },
  {
    category: "글자",
    name: "quantity-size",
    label: "수량 조절기 숫자 크기",
    base: "font-22",
    value: "22px",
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
    label: "큰 버튼 모서리",
    base: "radius-14",
    value: "14px",
  },
  {
    category: "간격과 형태",
    name: "button-radius-md",
    label: "중간 버튼 모서리",
    base: "radius-12",
    value: "12px",
  },
  {
    category: "간격과 형태",
    name: "modal-radius",
    label: "모달 모서리",
    base: "radius-22",
    value: "22px",
  },
  {
    category: "간격과 형태",
    name: "button-height-sm",
    label: "작은 버튼 높이",
    base: "size-36",
    value: "36px",
  },
  {
    category: "간격과 형태",
    name: "button-height-md",
    label: "중간 버튼 높이",
    base: "size-44",
    value: "44px",
  },
  {
    category: "간격과 형태",
    name: "button-height",
    label: "큰 버튼 높이",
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
    variable: "--press-ms",
    label: "버튼 누름 시간",
    base: "duration-" + rhythm.press,
    value: rhythm.press + "ms",
  },
  {
    category: "모션",
    name: "release-ms",
    variable: "--release-ms",
    label: "버튼 복원 시간",
    base: "duration-" + rhythm.release,
    value: rhythm.release + "ms",
  },
  {
    category: "모션",
    name: "scale",
    variable: "--scale",
    label: "누른 버튼의 크기 비율",
    base: "scale-96",
    value: "0.96",
  },
  {
    category: "모션",
    name: "switch-ms",
    variable: "--switch-ms",
    label: "스위치 손잡이 이동 시간",
    base: "duration-400",
    value: "400ms",
  },
  {
    category: "모션",
    name: "switch-curve",
    variable: "--switch-curve",
    label: "스위치 손잡이 이동 곡선",
    base: "curve-spring",
    value: curves["3"],
  },
  {
    category: "모션",
    name: "number-roll",
    label: "숫자가 굴러가는 시간",
    base: "duration-450",
    value: "450ms",
  },
  {
    category: "모션",
    name: "sheet-enter",
    label: "시트가 열리는 시간",
    base: "duration-260",
    value: "260ms",
  },
]

export function getTokens(theme: Theme, contrast: boolean): GuideToken[] {
  const palette = getPalette(theme, contrast)
  return [
    ...getGuideColors(theme, contrast).map((token) => ({
      ...token,
      variable: "--" + (variables[token.name] ?? token.name),
      category: "색상" as const,
    })),
    ...(["success", "danger"] as const).map((role) => {
      const name = `${role}-weak-text` as const
      return {
        name,
        variable: "--" + name,
        label: "Weak " + (role === "success" ? "성공" : "위험") + " 버튼 글자",
        base: "",
        value: palette[name],
        category: "상태 색상" as const,
      }
    }),
    ...examples,
  ]
}

export function searchTokens(
  tokens: GuideToken[],
  query: string
): GuideToken[] {
  const words = query.normalize("NFC").toLowerCase().trim().split(/\s+/)
  return tokens.filter(({ name, variable, label, base, value, category }) => {
    const text = [category, label, name, variable, base, value]
      .join(" ")
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
