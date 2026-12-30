"use client"

import { useEffect, useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { Marquee } from "@/components/ui/lab-motion"
import { TextTyping } from "@/components/ui/lab-text"
import { Button } from "@/components/sml/button"
import { Segment, SegmentItem } from "@/components/sml/segment"

const modes = { flip: "교체", reveal: "등장", typing: "입력", marquee: "흐름" }
type Mode = keyof typeof modes
export function MovingText({
  initial = "flip",
  words,
  interval = "0.65",
  message = "한 줄 알림",
  unit = "line",
  direction = "forward",
}: {
  initial?: Mode
  words?: string
  interval?: string
  message?: "한 줄 알림" | "두 줄 안내"
  unit?: "line" | "character"
  direction?: "forward" | "reverse" | "cross"
} = {}) {
  const [mode, setMode] = useState(initial)
  const [playing, setPlaying] = useState(false)
  const [frame, setFrame] = useState(0)
  const [run, setRun] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [full, setFull] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref)
  const foreground = usePageInView()
  const text =
    message === "두 줄 안내"
      ? "준비됐어요. 이어서 시작해요."
      : "오늘의 기록을 저장했어요."
  const variants = words
    ?.split(",")
    .map((word) => word.trim())
    .filter(Boolean)
  const running = playing && visible && foreground
  useEffect(() => {
    if (!running || mode === "marquee" || mode === "typing") return
    const timer = setTimeout(
      () => {
        setFrame(frame + 1)
        if (frame >= 2 && !(mode === "flip" && variants?.length))
          setPlaying(false)
      },
      mode === "flip" ? Number(interval) * 1000 : 260
    )
    return () => clearTimeout(timer)
  }, [running, frame, mode, interval, variants?.length])
  return (
    <div className="grid w-full max-w-80 gap-3" ref={ref}>
      <Segment
        className="w-full max-w-80"
        type="single"
        aria-label="표현 방식"
        value={mode}
        onValueChange={(v) => {
          if (v in modes) {
            setMode(v as Mode)
            setFrame(0)
            setCompleted(false)
            setPlaying(false)
          }
        }}
      >
        {Object.entries(modes).map(([id, label]) => (
          <SegmentItem key={id} value={id}>
            {label}
          </SegmentItem>
        ))}
      </Segment>
      <div className="grid min-h-20 items-center overflow-hidden text-lg font-semibold">
        {mode === "flip" && variants?.length ? (
          <span className="break-words">
            {variants[frame % variants.length]}
          </span>
        ) : mode === "marquee" ? (
          <Marquee paused={!running} reverse={direction === "reverse"}>
            <span>{text}</span>
          </Marquee>
        ) : mode === "typing" ? (
          <TextTyping
            key={run}
            text={text}
            active={frame > 0}
            paused={!running}
            onComplete={() => {
              setPlaying(false)
              setCompleted(true)
            }}
          />
        ) : mode === "reveal" && frame > 0 && frame < 3 ? (
          <span>
            {unit === "character"
              ? text.slice(0, Math.ceil((text.length * frame) / 3))
              : text.split(" ").slice(0, frame).join(" ")}
          </span>
        ) : mode === "flip" && frame > 0 ? (
          <span>
            오늘의 기록을{" "}
            {["", "작성했어요.", "정리했어요.", "저장했어요."][frame]}
          </span>
        ) : (
          <span>{text}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          data-preview-playing={playing ? "" : undefined}
          onClick={() => {
            if (
              !playing &&
              (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                ref.current?.closest('[data-ui-motion="reduce"]'))
            ) {
              setFull(true)
              return
            }
            if (
              !playing &&
              frame >= 3 &&
              !(mode === "flip" && variants?.length)
            )
              setFrame(1)
            else if (!playing && !frame && !variants?.length) setFrame(1)
            if (!playing && mode === "typing" && (!frame || completed)) {
              setRun(run + 1)
              setFrame(1)
              setCompleted(false)
            }
            setPlaying(!playing)
          }}
        >
          {playing ? "일시 정지" : "재생"}
        </Button>
        <Button
          variant="ghost"
          aria-expanded={full}
          onClick={() => setFull(!full)}
        >
          {full ? "접기" : "전체 문장 보기"}
        </Button>
      </div>
      {full && (
        <p className="text-sm">
          {mode === "flip" && variants?.length ? variants.join(" · ") : text}
        </p>
      )}
    </div>
  )
}
