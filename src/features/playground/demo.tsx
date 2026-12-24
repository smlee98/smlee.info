"use client"

import { createContext, useContext, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { Minus, Monitor, Moon, Pause, Play, Plus, Sun } from "lucide-react"
import { motion, useInView, usePageInView } from "motion/react"

import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { BookmarkButton } from "@/registry/transformed/components/bookmark-button"
import { DotGridSpotlight } from "@/registry/transformed/components/dot-grid-spotlight"
import {
  IconSwap,
  IconSwapItem,
} from "@/registry/transformed/components/icon-swap"
import { NumberRoll } from "@/registry/transformed/components/number-roll"
import { ProgressRing } from "@/registry/transformed/components/progress-ring"
import { TextFlip } from "@/registry/transformed/components/text-flip"
import { ThinkingIndicator } from "@/registry/transformed/components/thinking-indicator"

import { settings, wordsFor, type Values } from "./catalog"

const SecondaryDemo = dynamic(() =>
  import("./secondary").then((m) => m.SecondaryDemo)
)

export const ReducePreviewMotion = createContext(false)
function usePreviewMotion() {
  const system = useMediaQuery("(prefers-reduced-motion: reduce)")
  const gallery = useContext(ReducePreviewMotion)
  return system || gallery
}

function DeferredDemo({ slug, values }: { slug: string; values: Values }) {
  const ref = useRef<HTMLDivElement>(null)
  const ready = useInView(ref, { once: true, margin: "240px 0px" })
  return (
    <div ref={ref} className="flex w-full min-w-0 items-center justify-center">
      {ready && <SecondaryDemo slug={slug} values={values} />}
    </div>
  )
}
const icons = [
  { id: "sun", label: "해", Icon: Sun },
  { id: "moon", label: "달", Icon: Moon },
  { id: "monitor", label: "모니터", Icon: Monitor },
]
type InteractiveProps = {
  values: Values
  update: (key: string, value: string) => void
}

function Swap({ values, update }: InteractiveProps) {
  const index = icons.findIndex((item) => item.id === values.icon)
  const { Icon, label } = icons[index]
  const reduced = usePreviewMotion()
  return (
    <button
      type="button"
      aria-label={label + " 아이콘, 다음 아이콘으로 전환"}
      onClick={() => update("icon", icons[(index + 1) % icons.length].id)}
      className="relative grid size-16 place-items-center rounded-2xl border bg-background shadow-xs transition-transform active:scale-95"
    >
      <IconSwap>
        <IconSwapItem
          as={motion.span}
          key={index}
          {...(reduced ? { transition: { duration: 0 } } : {})}
          className="absolute"
        >
          <Icon
            strokeWidth={1.8}
            className={cn(
              "size-8",
              index === 0
                ? "fill-amber-300 text-amber-500"
                : index === 1
                  ? "fill-indigo-400 text-indigo-500"
                  : "text-blue-500"
            )}
          />
        </IconSwapItem>
      </IconSwap>
    </button>
  )
}

function Spotlight({ values }: { values: Values }) {
  const [point, setPoint] = useState({ x: 0.55, y: 0.46 })
  return (
    <button
      type="button"
      className="absolute inset-0 focus-visible:-outline-offset-4 [&_canvas]:max-w-full"
      aria-label="점 위에서 움직이거나 눌러 보세요"
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setPoint(
          event.detail
            ? {
                x: (event.clientX - rect.left) / rect.width,
                y: (event.clientY - rect.top) / rect.height,
              }
            : { x: point.x > 0.5 ? 0.3 : 0.7, y: 0.5 }
        )
      }}
    >
      <DotGridSpotlight
        restingPosition={point}
        spacing={+values.spacing}
        baseRadius={+values.size}
        activeRadius={+values.size + 2}
        interactionRadius={+values.radius}
        dotColor="rgba(128,145,170,.32)"
        activeDotColor={values.color ?? "#3981f6"}
        activeMinAlpha={0.15}
      />
    </button>
  )
}

function Animated({ slug, values }: { slug: string; values: Values }) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  const focused = usePageInView()
  const reduce = usePreviewMotion()
  const [running, setRunning] = useState(false)
  const play = running && visible && focused && !reduce
  const words = wordsFor(values.words ?? "")
  return (
    <div
      ref={ref}
      className="flex w-full min-w-0 flex-col items-center justify-center gap-3 px-4"
    >
      {slug === "text-flip" ? (
        <TextFlip
          key={values.words}
          play={play && words.length > 1}
          interval={+values.interval}
          className="max-w-full truncate text-2xl font-semibold tracking-tight sm:text-[1.75rem]"
        >
          {words.map((word, index) => (
            <span key={index}>{word}</span>
          ))}
        </TextFlip>
      ) : (
        <ThinkingIndicator
          color={values.color}
          label={values.label}
          play={play}
          speed={+values.speed}
        />
      )}
      {!reduce && !(slug === "text-flip" && words.length < 2) && (
        <Button
          data-slot="playback"
          data-preview-playing={play ? "" : undefined}
          size="sm"
          variant="secondary"
          className="min-w-24 rounded-full"
          type="button"
          aria-label={running ? "일시 정지" : "재생"}
          onClick={() => setRunning(!running)}
        >
          {running ? <Pause /> : <Play />}
          {running ? "일시 정지" : "재생"}
        </Button>
      )}
    </div>
  )
}
function Bookmark({ values, update }: InteractiveProps) {
  return (
    <BookmarkButton
      color={values.color}
      pressed={values.pressed === "true"}
      onPressedChange={(pressed) => update("pressed", String(pressed))}
    />
  )
}

function Counter({ values, update }: InteractiveProps) {
  const reduced = usePreviewMotion()
  const count = Number(values.count)
  const step = Number(values.step)
  const button =
    "grid size-9 place-items-center rounded-full border bg-background text-muted-foreground shadow-xs hover:text-foreground active:bg-muted"
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={button}
        aria-label="숫자 줄이기"
        onClick={() => update("count", String(Math.max(-999999, count - step)))}
      >
        <Minus className="size-4" />
      </button>
      <div
        aria-live="polite"
        className="min-w-24 text-center text-2xl font-semibold tracking-tight"
      >
        <NumberRoll value={count} duration={reduced ? 0 : +values.duration} />
      </div>
      <button
        type="button"
        className={button}
        aria-label="숫자 늘리기"
        onClick={() => update("count", String(Math.min(999999, count + step)))}
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

function Progress({ values, update }: InteractiveProps) {
  const value = Number(values.percent)
  return (
    <div className="flex flex-col items-center gap-2">
      <ProgressRing color={values.color} value={value} size={+values.size} />
      <Slider
        className="w-32"
        labels={["진행률 조절"]}
        value={[value]}
        style={{ "--ui-action": values.color } as React.CSSProperties}
        onValueChange={([next]) => update("percent", String(next))}
      />
    </div>
  )
}

// Embedded previews should not modify the visitor's drafts in the editor.
export function StandaloneDemo({ slug }: { slug: string }) {
  const [values, setValues] = useState(() => settings(slug))
  return (
    <Demo
      slug={slug}
      values={{ ...values, color: "var(--show-accent)" }}
      update={(key, value) =>
        setValues((previous) => ({ ...previous, [key]: value }))
      }
    />
  )
}

export function Demo({
  slug,
  values,
  update,
}: { slug: string } & InteractiveProps) {
  switch (slug) {
    case "bookmark-button":
      return <Bookmark update={update} values={values} />
    case "progress-ring":
      return <Progress update={update} values={values} />
    case "number-roll":
      return <Counter update={update} values={values} />
    case "icon-swap":
      return <Swap update={update} values={values} />
    case "text-flip":
    case "thinking-indicator":
      return <Animated slug={slug} values={values} />
    case "dot-grid-spotlight":
      return <Spotlight values={values} />
    default:
      return <DeferredDemo slug={slug} values={values} />
  }
}
