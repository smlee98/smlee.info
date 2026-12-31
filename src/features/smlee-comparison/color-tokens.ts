import type { CSSProperties } from "react"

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
  "red-500": "#DB3241",
  "red-700": "#B52235",
  "yellow-300": "#FFC533",
  "yellow-500": "#FFB800",
  "green-600": "#008459",
  "green-200": "#70E0B1",
  "gray-track": "#D3D9E2",
} as const

type Base = keyof typeof colors

const roles = [
  ["primary", "강조색", "blue-500", "blue-300"],
  ["on-primary", "강조색 위 글자", "white", "gray-900"],
  ["background", "기본 배경", "white", "gray-900"],
  ["surface", "보조 배경", "gray-50", "gray-800"],
  ["border", "구분선", "gray-100", "gray-600"],
  ["text", "기본 글자", "gray-700", "gray-50"],
  ["text-secondary", "보조 글자", "gray-500", "gray-300"],
  ["success", "성공", "green-600", "green-600"],
  ["warning", "주의", "yellow-500", "yellow-300"],
  ["danger", "위험", "red-500", "red-500"],
] as const satisfies readonly (readonly [string, string, Base, Base])[]

type Role = (typeof roles)[number][0]
const highContrast: Record<Theme, Partial<Record<Role, Base>>> = {
  light: {
    primary: "blue-700",
    border: "gray-450",
    "text-secondary": "gray-600",
  },
  dark: {
    primary: "blue-200",
    border: "gray-400",
    "text-secondary": "gray-200",
  },
}

export function getGuideColors(theme: Theme, contrast: boolean) {
  return roles.map(([name, label, light, dark]) => {
    const base =
      (contrast && highContrast[theme][name]) ||
      (theme === "light" ? light : dark)
    return { name, label, base, value: colors[base] }
  })
}

export function getPalette(theme: Theme, contrast: boolean) {
  const publicColors = Object.fromEntries(
    getGuideColors(theme, contrast).map(({ name, value }) => [name, value])
  ) as Record<Role, string>
  const pair = (light: string, dark: string) =>
    theme === "dark" ? dark : light
  return {
    primary: publicColors.primary,
    "on-primary": publicColors["on-primary"],
    success: publicColors.success,
    warning: publicColors.warning,
    danger: publicColors.danger,
    paper: publicColors.background,
    ink: publicColors.text,
    muted: publicColors["text-secondary"],
    soft: publicColors.surface,
    rail: publicColors.border,
    "guide-link": pair(colors["blue-700"], colors["blue-200"]),
    "control-track": pair(colors["gray-track"], colors["gray-600"]),
    "toast-neutral": pair(colors["gray-600"], colors["gray-track"]),
    "success-text": pair("#087950", colors["green-200"]),
    "danger-text": pair(colors["red-700"], colors["red-200"]),
    "warning-text": pair("#985800", "#FFC878"),
    "success-weak-text": pair("#066B47", colors["green-200"]),
    "danger-weak-text": pair("#C51F2C", colors["red-200"]),
    "success-pressed": "#00774F",
    "danger-pressed": "#CF293B",
    "warning-meter-text": pair("#875900", "#FFCE4D"),
    "danger-meter-text": pair("#C52838", "#FF7884"),
  }
}

type Palette = ReturnType<typeof getPalette>

export function colorStyle(light: Palette, dark?: Palette): CSSProperties {
  return Object.fromEntries(
    (Object.keys(light) as (keyof Palette)[]).map((name) => [
      "--" + name,
      dark && dark[name] !== light[name]
        ? "light-dark(" + light[name] + ", " + dark[name] + ")"
        : light[name],
    ])
  ) as CSSProperties
}

export const siteColorStyle = colorStyle(
  getPalette("light", false),
  getPalette("dark", false)
)
