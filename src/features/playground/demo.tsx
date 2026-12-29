"use client"

import { createContext, useContext, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { Minus, Monitor, Moon, Pause, Play, Plus, Sun } from "lucide-react"
import { motion, useInView, usePageInView } from "motion/react"

import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/sml/slider"
import { BookmarkButton } from "@/registry/components/bookmark-button"
import { DotGridSpotlight } from "@/registry/components/dot-grid-spotlight"
import { IconSwap, IconSwapItem } from "@/registry/components/icon-swap"
import { NumberRoll } from "@/registry/components/number-roll"
import { ProgressRing } from "@/registry/components/progress-ring"
import { TextFlip } from "@/registry/components/text-flip"
import { ThinkingIndicator } from "@/registry/components/thinking-indicator"

import { settings, thinkingPrompt, wordsFor, type Values } from "./catalog"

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
  const reduceMotion = usePreviewMotion()
  const ready = useInView(ref, { once: true, margin: "240px 0px" })
  return (
    <div ref={ref} className="flex w-full min-w-0 items-center justify-center">
      {ready && (
        <SecondaryDemo
          slug={slug}
          values={values}
          reduceMotion={reduceMotion}
        />
      )}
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
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)")
  const dark = index === 1 || (index === 2 && systemDark)
  const resting = { opacity: 0, scale: 0.68, rotate: index === 0 ? 55 : -55 }
  return (
    <button
      type="button"
      data-theme-preview={dark ? "dark" : "light"}
      aria-label={
        label + " 아이콘, " + (dark ? "밝은" : "어두운") + " 테마로 전환"
      }
      onClick={() => update("icon", dark ? "sun" : "moon")}
      className={cn(
        "group relative grid size-16 place-items-center rounded-[18px] border border-border/60 shadow-xs",
        !reduced && "transition-colors duration-200",
        dark ? "bg-slate-900" : "bg-white"
      )}
    >
      <IconSwap key={reduced ? "still" : "moving"}>
        <IconSwapItem
          as={motion.span}
          key={index}
          initial={resting}
          exit={resting}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { type: "spring", duration: 0.34, bounce: 0.08 }
          }
          className="absolute grid size-8 place-items-center"
        >
          <Icon
            strokeWidth={1.8}
            className={cn(
              "size-8",
              !reduced &&
                "transition-[scale] duration-190 group-active:scale-94 group-active:duration-95",
              index === 0
                ? "fill-amber-300 text-amber-600"
                : index === 1
                  ? "size-7 fill-indigo-200 text-indigo-300"
                  : dark
                    ? "size-7 text-sky-300"
                    : "size-7 text-blue-600"
            )}
          />
        </IconSwapItem>
      </IconSwap>
    </button>
  )
}

function Spotlight({ values }: { values: Values }) {
  const [point, setPoint] = useState<{ x: number; y: number } | undefined>({
    x: 0.55,
    y: 0.46,
  })
  return (
    <button
      type="button"
      className="absolute inset-0 focus-visible:-outline-offset-4 [&_canvas]:max-w-full"
      aria-label="점 위에서 움직이거나 눌러 보세요"
      onPointerLeave={() => setPoint(undefined)}
      onPointerCancel={() => setPoint(undefined)}
      onBlur={() => setPoint(undefined)}
      onClick={(event) => {
        if (event.detail === 0)
          setPoint({ x: (point?.x ?? 1) > 0.5 ? 0.3 : 0.7, y: 0.5 })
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
  const [phase, setPhase] = useState<"idle" | "running" | "answered">("idle")
  const running = phase === "running"
  const answered = phase === "answered"
  const thinking = slug === "thinking-indicator"
  const action = thinking
    ? running
      ? "답변 보기"
      : answered
        ? "다시 준비"
        : "재생"
    : running
      ? "일시 정지"
      : "재생"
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
          className="max-w-full text-center text-2xl leading-[1.35] font-semibold tracking-tight wrap-anywhere break-keep sm:text-[1.75rem]"
        >
          {words.map((word, index) => (
            <span key={index}>{word}</span>
          ))}
        </TextFlip>
      ) : (
        <ThinkingIndicator
          color={values.color}
          label={phase === "idle" ? thinkingPrompt(values.label) : values.label}
          response={answered ? "다음 회의는 오후 2시예요." : undefined}
          play={play}
          speed={+values.speed}
        />
      )}
      {(thinking || (!reduce && words.length > 1)) && (
        <Button
          data-slot="playback"
          aria-label={action}
          data-preview-playing={play ? "" : undefined}
          size="sm"
          variant="secondary"
          className="min-w-24 rounded-full"
          type="button"
          onClick={() =>
            setPhase(running ? (thinking ? "answered" : "idle") : "running")
          }
        >
          {running ? thinking ? null : <Pause /> : <Play />}
          {action}
        </Button>
      )}
    </div>
  )
}
function Bookmark({ values, update }: InteractiveProps) {
  return (
    <BookmarkButton
      reduceMotion={usePreviewMotion()}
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
    "group grid size-10 shrink-0 place-items-center rounded-full border border-border/75 bg-background text-muted-foreground transition-colors hover:text-foreground active:bg-muted"
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={button}
        aria-label="숫자 줄이기"
        onClick={() => update("count", String(Math.max(-999999, count - step)))}
      >
        <Minus className="size-4 transition-transform duration-190 group-active:scale-90 group-active:duration-95 motion-reduce:transition-none" />
      </button>
      <div
        aria-live="polite"
        aria-atomic="true"
        className="grid w-28 justify-items-center text-2xl font-semibold tracking-tight [&>span]:min-w-[4.5ch]"
      >
        <NumberRoll value={count} duration={reduced ? 0 : +values.duration} />
      </div>
      <button
        type="button"
        className={button}
        aria-label="숫자 늘리기"
        onClick={() => update("count", String(Math.min(999999, count + step)))}
      >
        <Plus className="size-4 transition-transform duration-190 group-active:scale-90 group-active:duration-95 motion-reduce:transition-none" />
      </button>
    </div>
  )
}

function Progress({ values, update }: InteractiveProps) {
  const value = Number(values.percent)
  return (
    <div className="flex flex-col items-center gap-2">
      <ProgressRing
        color={values.color}
        value={value}
        size={+values.size}
        reduceMotion={usePreviewMotion()}
      />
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
