import type { Values } from "./catalog"

export const filename = "2026_Design-System_Interaction_Guidelines.pdf"
const patterns = { light: 35, double: [35, 65, 35], long: 125 }
const palettes = {
  winter: ["#8495ab33", "#a6d5fc", "#6eb7f1", "#3085db", "#2058a5"],
  halloween: ["#8495ab33", "#ffdaa0", "#ffab58", "#f47736", "#bb4829"],
} as const
const levels = [
  "0102012",
  "1200201",
  "0210321",
  "0210130",
  "2301302",
  "1024423",
  "0422302",
  "0321413",
  "4220012",
  "2032241",
  "1202310",
  "3130213",
].join("")
export const activities = Array.from(levels, (value, index) => ({
  date: new Date(Date.UTC(2026, 1, index + 1)).toISOString().slice(0, 10),
  count: Number(value),
  level: Number(value),
}))

function numberIn(
  value: string | undefined,
  fallback: number,
  min: number,
  max: number
) {
  const numeric = value?.trim() ? Number(value) : fallback
  return Number.isFinite(numeric)
    ? Math.min(max, Math.max(min, numeric))
    : fallback
}

export function options(values: Values) {
  return {
    text: values.text ?? "안녕하세요!",
    duration: numberIn(values.duration, 0.3, 0, 3),
    pattern:
      values.pattern === "double" || values.pattern === "long"
        ? patterns[values.pattern]
        : patterns.light,
    width: `${numberIn(values.width, 80, 20, 100)}%`,
    ellipsis: values.ellipsis ?? "…",
    palette:
      values.theme === "winter" || values.theme === "halloween"
        ? palettes[values.theme]
        : undefined,
  }
}

export function secondaryCode(slug: string, values: Values): string {
  const { text, duration, pattern, width, ellipsis, palette } = options(values)

  switch (slug) {
    case "copy-button":
      return `"use client"

import { useState } from "react"
import { useToastOptions } from "@/hooks/use-toast-options"
import { toast } from "sonner"
import { CopyButton } from "@/components/copy-button"

// 공통 레이아웃에 Toaster가 없다면 "@/components/ui/sonner"에서 가져와
// <Toaster position="bottom-center" />를 한 번만 렌더링해 주세요.

export default function Example() {
  const toastOptions = useToastOptions()
  const [failed, setFailed] = useState(false)

  return (
    <>
      <CopyButton
        aria-label="샘플 문구 복사"
        text={${JSON.stringify(text)}}
        onClick={() => setFailed(false)}
        onCopySuccess={() => toast.success("문구를 복사했어요.", toastOptions())}
        onCopyError={() => setFailed(true)}
      />
      {failed && <p role="status">복사하지 못했어요. 다시 시도해 주세요.</p>}
    </>
  )
}`
    case "chevrons-up-down-icon":
      return `"use client"

import { useRef, useState } from "react"
import { useReducedMotion } from "motion/react"
import {
  ChevronsUpDownIcon,
  type ChevronsUpDownIconHandle,
} from "@/components/chevrons-up-down-icon"

export default function Example() {
  const icon = useRef<ChevronsUpDownIconHandle>(null)
  const [flipped, setFlipped] = useState(false)
  const reduce = useReducedMotion()

  return (
    <button
      type="button"
      aria-label="화살표 방향 바꾸기"
      aria-pressed={flipped}
      onClick={() => {
        if (flipped) icon.current?.stopAnimation()
        else icon.current?.startAnimation()
        setFlipped(!flipped)
      }}
    >
      <ChevronsUpDownIcon ref={icon} duration={reduce ? 0 : ${duration}} />
    </button>
  )
}`
    case "haptic":
      return `"use client"

import { haptic } from "@/lib/haptic"

export default function Example() {
  return (
    <button type="button" onClick={() => haptic(${JSON.stringify(pattern)})}>
      진동 체험하기
    </button>
  )
}`
    case "middle-truncation":
      return `"use client"

import { MiddleTruncation } from "@/components/middle-truncation"

export default function Example() {
  return (
    <div style={{ width: ${JSON.stringify(width)} }}>
      <MiddleTruncation ellipsis={${JSON.stringify(ellipsis)}}>
        {${JSON.stringify(filename)}}
      </MiddleTruncation>
    </div>
  )
}`
    case "github-contributions":
      return `"use client"

import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
} from "@/components/contribution-graph"

const levels = "${levels}"
const data = Array.from(levels, (value, index) => ({
  date: new Date(Date.UTC(2026, 1, index + 1)).toISOString().slice(0, 10),
  count: Number(value),
  level: Number(value),
}))${palette ? `\nconst palette = ${JSON.stringify(palette)}` : ""}

export default function Example() {
  return (
    <ContributionGraph data={data} blockSize={10} blockMargin={3}>
      <ContributionGraphCalendar hideMonthLabels title="12주간의 예시 기여 그래프">
        {({ activity, dayIndex, weekIndex }) => (
          <ContributionGraphBlock
            activity={activity}
            dayIndex={dayIndex}
            weekIndex={weekIndex}${palette ? "\n            style={{ fill: palette[activity.level] }}" : ""}
          />
        )}
      </ContributionGraphCalendar>
    </ContributionGraph>
  )
}`
    default:
      return ""
  }
}
