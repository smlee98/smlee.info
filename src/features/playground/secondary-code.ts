import type { Values } from "./catalog"

export const filenames = [
  "2026_Design-System_Interaction_Guidelines_01.pdf",
  "2026_Design-System_Interaction_Guidelines_02.pdf",
]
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
export const calendarLabels = {
  months: Array.from({ length: 12 }, (_, i) => String(i + 1) + "월"),
  weekdays: ["일", "월", "화", "수", "목", "금", "토"],
}
export const activities = Array.from(levels, (value, index) => ({
  date: new Date(Date.UTC(2026, 10, 29 + index)).toISOString().slice(0, 10),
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

import { useId, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"
import {
  ChevronsUpDownIcon,
  type ChevronsUpDownIconHandle,
} from "@/components/chevrons-up-down-icon"

export default function Example() {
  const icon = useRef<ChevronsUpDownIconHandle>(null)
  const info = useId()
  const [flipped, setFlipped] = useState(false)
  const reduce = useReducedMotion()

  return (
    <div>
    <button
      type="button"
      aria-controls={info}
      aria-expanded={flipped}
      onClick={() => {
        if (flipped) icon.current?.stopAnimation()
        else icon.current?.startAnimation()
        setFlipped(!flipped)
      }}
    >
      파일 정보 <ChevronsUpDownIcon ref={icon} duration={reduce ? 0 : ${duration}} />
    </button>
    <p id={info} hidden={!flipped}>프로젝트 안내서 · PDF · 1.2MB</p>
    </div>
  )
}`
    case "haptic":
      return `"use client"

import { useState } from "react"
import { haptic } from "@/lib/haptic"

export default function Example() {
  const [supported, setSupported] = useState<boolean>()
  return (
    <div>
      <button type="button" onClick={() => setSupported(haptic(${JSON.stringify(pattern)}))}>
        진동 체험하기
      </button>
      <p role="status">{supported === undefined ? "지원되는 모바일 기기에서 느낄 수 있어요" : supported ? "기기 설정에 따라 진동이 다를 수 있어요" : "이 기기에서는 진동을 지원하지 않아요"}</p>
    </div>
  )
}`
    case "middle-truncation":
      return `"use client"

import { MiddleTruncation } from "@/components/middle-truncation"

export default function Example() {
  return (
    <div style={{ width: ${JSON.stringify(width)} }}>
      {${JSON.stringify(filenames)}.map(name => (
        <details key={name}>
          <summary className="cursor-pointer">
            <MiddleTruncation minEnd={6} ellipsis={${JSON.stringify(ellipsis)}}>{name}</MiddleTruncation>
          </summary>
          <p className="wrap-anywhere">
            {name.slice(0, -6)}<span className="whitespace-nowrap">{name.slice(-6)}</span>
          </p>
        </details>
      ))}
    </div>
  )
}`
    case "github-contributions":
      return `"use client"

import { useState } from "react"
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
} from "@/components/contribution-graph"

const labels = ${JSON.stringify(calendarLabels)}
const levels = "${levels}"
const data = Array.from(levels, (value, index) => ({
  date: new Date(Date.UTC(2026, 10, 29 + index)).toISOString().slice(0, 10),
  count: Number(value),
  level: Number(value),
}))${palette ? `\nconst palette = ${JSON.stringify(palette)}` : ""}

export default function Example() {
  const [index, select] = useState(() => data.findIndex(day => day.date === "2026-12-31"))
  const selected = data[index]
  return (
    <figure className="grid justify-items-center gap-2">
      <ContributionGraph data={data} labels={labels} blockSize={12} blockMargin={4} fontSize={11}>
        <ContributionGraphCalendar showWeekdays title="12주간의 예시 기여 그래프"
          tabIndex={0} role="slider" aria-label="기여 날짜"
          aria-valuemin={1} aria-valuemax={data.length} aria-valuenow={index+1}
          aria-valuetext={selected.date + " · " + selected.count + "회"}
          onKeyDown={event => {
            const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1, PageUp: 7, PageDown: -7, Home: -data.length, End: data.length }
            if (event.ctrlKey || event.metaKey || event.altKey || !Object.hasOwn(steps, event.key)) return
            event.preventDefault()
            select(Math.max(0, Math.min(data.length - 1, index + steps[event.key])))
          }}>
          {({ activity, dayIndex, weekIndex }) => (
            <ContributionGraphBlock
              activity={activity}
              dayIndex={dayIndex}
              weekIndex={weekIndex}
              onClick={() => select(data.findIndex(day => day.date === activity.date))}
              style={{${palette ? " fill: palette[activity.level]," : ""} stroke: activity.date === selected.date ? "currentColor" : undefined }}
            />
          )}
        </ContributionGraphCalendar>
      </ContributionGraph>
      <figcaption className="flex items-center gap-3 text-sm tabular-nums">
        <button disabled={!index} onClick={() => select(index - 1)} type="button">하루 전</button>
        <span role="status">{selected.date} · {selected.count}회</span>
        <button disabled={index === data.length - 1} onClick={() => select(index + 1)} type="button">하루 뒤</button>
      </figcaption>
    </figure>
  )
}`
    default:
      return ""
  }
}
