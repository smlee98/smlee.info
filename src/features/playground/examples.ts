import { wordsFor, type Values } from "./catalog"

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
      <NumberRoll value={value} duration={${values.duration}} />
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
// 진행률을 조절하려면 @smlee/slider도 함께 설치해 주세요.
import { Slider } from "@/components/ui/slider"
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

import { TextFlip } from "@/components/text-flip"

const words = ${JSON.stringify(wordsFor(values.words))}

export default function Example() {
  return (
    <TextFlip interval={${values.interval}}>
      {words.map((word, i) => <span key={i}>{word}</span>)}
    </TextFlip>
  )
}`
    case "thinking-indicator":
      return `"use client"

import { ThinkingIndicator } from "@/components/thinking-indicator"

export default function Example() {
  return (
    <ThinkingIndicator
      label={${JSON.stringify(values.label)}}
      speed={${values.speed}}${values.color ? `\n      color="${values.color}"` : ""}
      play
    />
  )
}`
    case "icon-swap":
      return `"use client"

import { useState } from "react"
import { Sun, Moon, Monitor } from "lucide-react"
import { IconSwap, IconSwapItem } from "@/components/icon-swap"

const icons = [Sun, Moon, Monitor]

export default function Example() {
  const [index, setIndex] = useState(${["sun", "moon", "monitor"].indexOf(values.icon)})
  const Icon = icons[index]
  return (
    <button
      type="button"
      aria-label="다음 아이콘으로 전환"
      className="relative grid size-16 place-items-center rounded-2xl border"
      onClick={() => setIndex((index + 1) % icons.length)}
    >
      <IconSwap>
        <IconSwapItem key={index} className="absolute">
          <Icon size={32} strokeWidth={1.8} className={[
            "fill-amber-300 text-amber-500",
            "fill-indigo-400 text-indigo-500",
            "text-blue-500"
          ][index]} />
        </IconSwapItem>
      </IconSwap>
    </button>
  )
}`
    case "dot-grid-spotlight":
      return `"use client"

import { DotGridSpotlight } from "@/components/dot-grid-spotlight"

export default function Example() {
  return (
    <div className="relative h-52 w-full overflow-hidden rounded-2xl">
      <DotGridSpotlight
        restingPosition={{ x: 0.55, y: 0.46 }}
        spacing={${values.spacing}}
        interactionRadius={${values.radius}}
        baseRadius={${values.size}}
        activeRadius={${+values.size + 2}}
        dotColor="rgba(128,145,170,.32)"
        activeDotColor="${values.color ?? "#3981f6"}"
        activeMinAlpha={0.15}
      />
    </div>
  )
}`
  }
}
