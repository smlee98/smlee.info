import { thinkingPrompt, wordsFor, type Values } from "./catalog"

export function primaryCode(slug: string, values: Values) {
  switch (slug) {
    case "number-roll":
      return `"use client"

import { useState } from "react"
import { NumberRoll } from "@/components/number-roll"

export default function Example() {
  const [value, setValue] = useState(${values.count})
  return (
    <div className="flex items-center gap-4">
      <button type="button" aria-label="숫자 줄이기"
        onClick={() => setValue(value - ${values.step})}>−</button>
      <span aria-live="polite" aria-atomic="true" className="inline-flex min-w-24 justify-end">
        <NumberRoll value={value} duration={${values.duration}} />
      </span>
      <button type="button" aria-label="숫자 늘리기"
        onClick={() => setValue(value + ${values.step})}>+</button>
    </div>
  )
}`
    case "bookmark-button":
      return `"use client"

import { useState } from "react"
import { BookmarkButton } from "@/components/bookmark-button"

export default function Example() {
  const [pressed, setPressed] = useState(${values.pressed})
  return (
    <BookmarkButton
      pressed={pressed}
      onPressedChange={setPressed}
      color="${values.color}"
    />
  )
}`
    case "progress-ring":
      return `"use client"

import { useState } from "react"
// 진행률을 조절하려면 @smlee/sml-slider도 함께 설치해 주세요.
import { Slider } from "@/components/sml/slider"
import { ProgressRing } from "@/components/progress-ring"

export default function Example() {
  const [value, setValue] = useState(${values.percent})
  return (
    <div className="flex flex-col items-center gap-2">
      <ProgressRing value={value} size={${values.size}} color="${values.color}" />
      <Slider className="w-32" labels={["진행률 조절"]} value={[value]}
        style={{ "--ui-action": "${values.color}" } as React.CSSProperties}
        onValueChange={([next]) => setValue(next)} />
    </div>
  )
}`
    case "text-flip":
      return `"use client"

import { useState } from "react"
import { TextFlip } from "@/components/text-flip"

const words = ${JSON.stringify(wordsFor(values.words))}

export default function Example() {
  const [playing, setPlaying] = useState(false)
  return (
    <div className="grid justify-items-center gap-3">
    <TextFlip play={playing} interval={${values.interval}} className="text-center wrap-anywhere break-keep">
      {words.map((word, i) => <span key={i}>{word}</span>)}
    </TextFlip>
    {words.length > 1 && <button className="motion-reduce:hidden" type="button" onClick={() => setPlaying(!playing)}>{playing ? "일시 정지" : "재생"}</button>}
    </div>
  )
}`
    case "thinking-indicator":
      return `"use client"

import { useState } from "react"
import { ThinkingIndicator } from "@/components/thinking-indicator"

export default function Example() {
  const [phase, setPhase] = useState<"idle" | "running" | "answered">("idle")
  return (
    <div className="grid justify-items-center gap-3">
    <ThinkingIndicator
      label={phase === "idle" ? ${JSON.stringify(thinkingPrompt(values.label))} : ${JSON.stringify(values.label)}}
      speed={${values.speed}}${values.color ? `\n      color="${values.color}"` : ""}
      play={phase === "running"}
      response={phase === "answered" ? "다음 회의는 오후 2시예요." : undefined}
    />
    <button type="button" onClick={() => setPhase(phase === "running" ? "answered" : "running")}>
      {phase === "running" ? "답변 보기" : phase === "answered" ? "다시 준비" : "재생"}
    </button>
    </div>
  )
}`
    case "icon-swap":
      return `"use client"

import { useState, useSyncExternalStore } from "react"
import { motion } from "motion/react"
import { Sun, Moon, Monitor } from "lucide-react"
import { IconSwap, IconSwapItem } from "@/components/icon-swap"

const icons = [Sun, Moon, Monitor]
const preference = "(prefers-color-scheme: dark)"
function subscribe(notify: () => void) {
  const media = window.matchMedia(preference)
  media.addEventListener("change", notify)
  return () => media.removeEventListener("change", notify)
}

export default function Example() {
  const [index, setIndex] = useState(${["sun", "moon", "monitor"].indexOf(values.icon)})
  const Icon = icons[index]
  const systemDark = useSyncExternalStore(subscribe, () => window.matchMedia(preference).matches, () => false)
  const dark = index === 1 || (index === 2 && systemDark)
  const resting = { opacity: 0, scale: 0.68, rotate: index === 0 ? 55 : -55 }
  return (
    <button
      type="button"
      aria-label={dark ? "밝은 테마로 전환" : "어두운 테마로 전환"}
      data-theme-preview={dark ? "dark" : "light"}
      className="relative grid size-16 place-items-center rounded-[18px] border border-border/60 bg-white shadow-xs motion-safe:transition-colors motion-safe:duration-200 data-[theme-preview=dark]:bg-slate-900"
      onClick={() => setIndex(dark ? 0 : 1)}
    >
      <IconSwap>
        <IconSwapItem as={motion.span} key={index} initial={resting} exit={resting}
          animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", duration: 0.34, bounce: 0.08 }} className="absolute grid size-8 place-items-center">
          <Icon size={index === 0 ? 32 : 28} strokeWidth={1.8} className={[
            "fill-amber-300 text-amber-600",
            "fill-indigo-200 text-indigo-300",
            dark ? "text-sky-300" : "text-blue-600"
          ][index]} />
        </IconSwapItem>
      </IconSwap>
    </button>
  )
}`
    case "dot-grid-spotlight":
      return `"use client"

import { useState } from "react"
import { DotGridSpotlight } from "@/components/dot-grid-spotlight"

export default function Example() {
  const [point, setPoint] = useState<{ x: number; y: number } | undefined>({ x: 0.55, y: 0.46 })
  return (
    <button type="button" className="relative h-52 w-full overflow-hidden rounded-2xl"
      aria-label="점 위에서 움직이거나 눌러 보세요"
      onPointerLeave={() => setPoint(undefined)} onPointerCancel={() => setPoint(undefined)}
      onBlur={() => setPoint(undefined)}
      onClick={event => { if (!event.detail) setPoint({ x: (point?.x ?? 1) > 0.5 ? 0.3 : 0.7, y: 0.5 }) }}>

      <DotGridSpotlight
        restingPosition={point}
        spacing={${values.spacing}}
        interactionRadius={${values.radius}}
        baseRadius={${values.size}}
        activeRadius={${+values.size + 2}}
        dotColor="rgba(128,145,170,.32)"
        activeDotColor="${values.color ?? "#3981f6"}"
        activeMinAlpha={0.15}
      />
    </button>
  )
}`
  }
}
