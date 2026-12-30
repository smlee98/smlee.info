"use client"

import { useEffect, useRef, useState } from "react"
import { Play, RotateCcw, Square } from "lucide-react"

import { Loader, TextShimmer } from "@/components/ui/chat-format"
import { StreamingText } from "@/components/ui/lab-text"
import { Button } from "@/components/sml/button"

const sample = [
  "이번 주에 ",
  "작업 7건을 ",
  "마쳤어요. ",
  "남은 작업 2건은 ",
  "다음 주에 ",
  "이어서 해요.",
]

type Phase = "idle" | "running" | "stopped" | "complete"
const idle: { count: number; phase: Phase } = { count: 0, phase: "idle" }

export function Response({
  initial = "stream",
  pace = "차분하게",
  label,
  speed = 1,
  chunks = sample,
}: {
  initial?: "stream" | "thinking" | "shimmer"
  label?: string
  speed?: number
  pace?: "차분하게" | "빠르게"
  chunks?: string[]
} = {}) {
  const words =
    initial === "thinking" ? ["다음 회의는 ", "오후 2시예요."] : chunks
  const fullText = words.join("").normalize("NFC")
  const start = useRef<HTMLButtonElement>(null)
  const [stream, setStream] = useState(idle)
  const { count, phase } = stream
  const running = phase === "running"
  const status =
    phase === "idle"
      ? "준비됨"
      : running
        ? "응답 중"
        : phase === "stopped"
          ? "중지됨"
          : "완료"
  useEffect(() => {
    if (!running || initial === "shimmer") return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scope = start.current?.closest("[data-ui-motion]")
    const finishIfReduced = () => {
      if (media.matches || scope?.getAttribute("data-ui-motion") === "reduce") {
        setStream((current) =>
          current.phase === "running"
            ? { count: words.length, phase: "complete" }
            : current
        )
      }
    }
    const observer = scope ? new MutationObserver(finishIfReduced) : undefined
    if (scope)
      observer?.observe(scope, {
        attributes: true,
        attributeFilter: ["data-ui-motion"],
      })
    media.addEventListener("change", finishIfReduced)
    finishIfReduced()
    return () => {
      media.removeEventListener("change", finishIfReduced)
      observer?.disconnect()
    }
  }, [running, words.length, initial])
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(
      () => {
        const next = Math.min(count + 1, words.length)
        setStream((current) =>
          current.phase === "running"
            ? {
                count: next,
                phase: next === words.length ? "complete" : "running",
              }
            : current
        )
      },
      initial === "shimmer" && count === 0
        ? 3000
        : pace === "빠르게"
          ? 170
          : 320 / speed
    )
    return () => window.clearTimeout(timer)
  }, [count, pace, running, words.length, initial, speed])

  return (
    <div className="grid w-full max-w-80 gap-3">
      <div className="grid gap-2">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-sm font-medium text-muted-foreground">
          <strong className="text-lg text-foreground">
            {initial === "thinking"
              ? label && label !== "답변을 준비하고 있어요"
                ? label
                : "다음 회의는 언제예요?"
              : "작업 요약"}
          </strong>
          <span role="status">{status}</span>
        </div>
        <div className="relative min-h-16 text-base leading-7">
          <p className="invisible" aria-hidden>
            {fullText}
          </p>
          <p className="absolute inset-0">
            {count > 0 ? (
              <StreamingText
                text={words.slice(0, count).join("").normalize("NFC")}
              />
            ) : (
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                {running && <Loader variant="dots" decorative />}
                <TextShimmer active={running}>
                  {running
                    ? label || "응답을 준비하고 있어요…"
                    : "새 응답을 받아 보세요."}
                </TextShimmer>
              </span>
            )}
          </p>
        </div>
      </div>
      {initial === "shimmer" && phase === "complete" && (
        <span role="status" className="text-sm">
          준비를 마쳤어요.
        </span>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          ref={start}
          disabled={!words.length}
          variant="secondary"

          onClick={(event) => {
            if (running && initial !== "stream") {
              setStream({ count: words.length, phase: "complete" })
            } else if (running) {
              setStream({ count, phase: "stopped" })
            } else if (
              window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
              event.currentTarget.closest('[data-ui-motion="reduce"]')
            ) {
              setStream({ count: words.length, phase: "complete" })
            } else {
              setStream({
                count: phase === "stopped" ? count : 0,
                phase: "running",
              })
            }
          }}
        >
          {running ? <Square aria-hidden /> : <Play aria-hidden />}
          {running
            ? initial === "shimmer"
              ? "완료 보기"
              : initial === "thinking"
                ? "답변 보기"
                : "응답 중지"
            : phase === "idle"
              ? initial === "shimmer"
                ? "준비 시작"
                : initial === "thinking"
                  ? "재생"
                  : "응답 시작"
              : phase === "stopped"
                ? "이어서 응답"
                : "다시 응답"}
        </Button>
        {phase !== "idle" && (
          <Button
            type="button"

            variant="ghost"
            onClick={() => {
              start.current?.focus()
              setStream(idle)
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
