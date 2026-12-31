export const roles = [
  ["primary", "주요 동작"],
  ["on-primary", "버튼 글자"],
  ["paper", "화면 배경"],
  ["ink", "본문과 초점선"],
  ["muted", "보조 설명"],
  ["soft", "선택 배경과 음량 트랙"],
  ["rail", "구분선과 꺼진 스위치"],
  ["error", "오류 문구"],
] as const

type Role = (typeof roles)[number][0]
export type Theme = "light" | "dark"
const colors = {
  white: "#FFFFFF",
  "blue-200": "#97CEFF",
  "blue-300": "#56ADFF",
  "blue-500": "#0084FF",
  "blue-700": "#0056B3",
  "gray-50": "#F1F3F7",
  "gray-100": "#E6E9EF",
  "gray-200": "#CED4DD",
  "gray-300": "#B4BCC7",
  "gray-400": "#929BAB",
  "gray-450": "#828B9B",
  "gray-500": "#697383",
  "gray-600": "#495363",
  "gray-700": "#3B4453",
  "gray-800": "#2F3742",
  "gray-900": "#1C222B",
  "red-200": "#FFABB5",
  "red-700": "#B52235",
} as const

type Base = keyof typeof colors
const palettes: Record<Theme, Record<Role, Base>> = {
  light: {
    primary: "blue-500",
    "on-primary": "white",
    paper: "white",
    ink: "gray-700",
    muted: "gray-500",
    soft: "gray-50",
    rail: "gray-100",
    error: "red-700",
  },
  dark: {
    primary: "blue-300",
    "on-primary": "gray-900",
    paper: "gray-900",
    ink: "gray-50",
    muted: "gray-300",
    soft: "gray-800",
    rail: "gray-600",
    error: "red-200",
  },
}
const highContrast = {
  light: { primary: "blue-700", rail: "gray-450", muted: "gray-600" },
  dark: { primary: "blue-200", rail: "gray-400", muted: "gray-200" },
} as const

export function getColorTokens(theme: Theme, contrast: boolean) {
  const bases = contrast
    ? { ...palettes[theme], ...highContrast[theme] }
    : palettes[theme]
  return roles.map(([name, label]) => ({
    name,
    label,
    base: bases[name],
    value: colors[bases[name]],
  }))
}

export function getPalette(theme: Theme, contrast: boolean) {
  return Object.fromEntries(
    getColorTokens(theme, contrast).map(({ name, value }) => [name, value])
  ) as Record<Role, string>
}

export function getGuideColors(theme: Theme, contrast: boolean) {
  const dark = theme === "dark"
  return [
    ...getColorTokens(theme, contrast),
    {
      name: "success-fill",
      label: "승인 버튼",
      base: "green-600",
      value: "#008459",
    },
    {
      name: "success-text",
      label: "성공 알림 글자",
      base: dark ? "green-200" : "green-700",
      value: dark ? "#70E0B1" : "#087950",
    },
    {
      name: "danger-fill",
      label: "삭제 버튼과 한도 초과",
      base: "red-500",
      value: "#DB3241",
    },
    {
      name: "meter-warning",
      label: "한도 임박과 도달",
      base: dark ? "yellow-300" : "yellow-500",
      value: dark ? "#FFC533" : "#FFB800",
    },
  ]
}

function channels(hex: string) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16))
}

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function buttonContrast(theme: Theme, contrast: boolean) {
  const palette = getPalette(theme, contrast)
  const text = channels(palette["on-primary"])
  const background = channels(palette.primary)
  const pressed = contrast
    ? background
    : background.map((value, index) =>
        Math.round(value * 0.85 + text[index] * 0.15)
      )
  const foreground = luminance(text)
  function ratio(rgb: number[]) {
    const surface = luminance(rgb)
    return (
      (Math.max(surface, foreground) + 0.05) /
      (Math.min(surface, foreground) + 0.05)
    )
  }
  return { rest: ratio(background), pressed: ratio(pressed) }
}
