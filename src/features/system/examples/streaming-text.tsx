"use client"

import { useEffect, useRef, useState } from "react"
import { Play, RotateCcw, Square } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { Button } from "@/components/ui/button"
import { StreamingText } from "@/components/ui/lab-text"

const chunks = [
  "이번 주에 ",
  "작업 7건을 ",
  "마쳤어요. ",
  "남은 작업 2건은 ",
  "다음 주에 ",
  "이어서 해요.",
]
const fullText = chunks.join("")
type Phase = "idle" | "running" | "stopped" | "complete"
const initial: { count: number; phase: Phase } = { count: 0, phase: "idle" }

export default function Example({
  pace = "차분하게",
}: { pace?: "차분하게" | "빠르게" } = {}) {
  const start = useRef<HTMLButtonElement>(null)
  const [stream, setStream] = useState(initial)
  const reduced = useReducedMotion()
  const { count, phase } = stream
  const running = phase === "running" && !reduced
  const visualCount = reduced && phase === "running" ? chunks.length : count
  const status =
    phase === "idle"
      ? "준비됨"
      : running
        ? "응답 중"
        : phase === "stopped"
          ? "중지됨"
          : "완료"
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(
      () => {
        const next = count + 1
        setStream({
          count: next,
          phase: next === chunks.length ? "complete" : "running",
        })
      },
      pace === "빠르게" ? 170 : 320
    )
    return () => window.clearTimeout(timer)
  }, [count, pace, running])

  return (
    <div className="grid w-full max-w-64 gap-3">
      <div className="rounded-2xl border bg-background px-4 py-3.5 shadow-xs">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
          <span>작업 요약</span>
          <span role="status">{status}</span>
        </div>
        <div className="relative text-sm leading-6 font-medium">
          <p className="invisible" aria-hidden>
            {fullText}
          </p>
          <p className="absolute inset-0">
            {visualCount > 0 ? (
              <StreamingText text={chunks.slice(0, visualCount).join("")} />
            ) : (
              <span className="text-muted-foreground">
                새 응답을 받아 보세요.
              </span>
            )}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          type="button"
          ref={start}
          variant="secondary"
          size="sm"
          onClick={(event) => {
            if (running) {
              setStream({ count, phase: "stopped" })
            } else if (
              reduced ||
              event.currentTarget.closest('[data-ui-motion="reduce"]')
            ) {
              setStream({ count: chunks.length, phase: "complete" })
            } else {
              setStream({ count: 0, phase: "running" })
            }
          }}
        >
          {running ? <Square aria-hidden /> : <Play aria-hidden />}
          {running ? "응답 중지" : phase === "idle" ? "응답 시작" : "다시 응답"}
        </Button>
        {phase !== "idle" && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              start.current?.focus()
              setStream(initial)
            }}
          >
            <RotateCcw aria-hidden />
            초기화
          </Button>
        )}
      </div>
    </div>
  )
}
