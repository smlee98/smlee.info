"use client"

import { useEffect, useRef, useState } from "react"
import { Play, RotateCcw, Square } from "lucide-react"

import { Button } from "@/components/ui/button"
import { StreamingText } from "@/components/ui/lab-text"

const sample = [
  "이번 주에 ",
  "작업 7건을 ",
  "마쳤어요. ",
  "남은 작업 2건은 ",
  "다음 주에 ",
  "이어서 해요.",
]

type Phase = "idle" | "running" | "stopped" | "complete"
const initial: { count: number; phase: Phase } = { count: 0, phase: "idle" }

export default function Example({
  pace = "차분하게",
  chunks = sample,
}: { pace?: "차분하게" | "빠르게"; chunks?: string[] } = {}) {
  const fullText = chunks.join("").normalize("NFC")
  const start = useRef<HTMLButtonElement>(null)
  const [stream, setStream] = useState(initial)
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
    if (!running) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scope = start.current?.closest("[data-ui-motion]")
    const finishIfReduced = () => {
      if (media.matches || scope?.getAttribute("data-ui-motion") === "reduce") {
        setStream((current) =>
          current.phase === "running"
            ? { count: chunks.length, phase: "complete" }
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
  }, [running, chunks.length])
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(
      () => {
        const next = Math.min(count + 1, chunks.length)
        setStream((current) =>
          current.phase === "running"
            ? {
                count: next,
                phase: next === chunks.length ? "complete" : "running",
              }
            : current
        )
      },
      pace === "빠르게" ? 170 : 320
    )
    return () => window.clearTimeout(timer)
  }, [count, pace, running, chunks.length])

  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="border-s-2 border-border/75 ps-3">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-xs font-medium text-muted-foreground">
          <span>작업 요약</span>
          <span role="status">{status}</span>
        </div>
        <div className="relative text-sm leading-6">
          <p className="invisible" aria-hidden>
            {fullText}
          </p>
          <p className="absolute inset-0">
            {count > 0 ? (
              <StreamingText
                text={chunks.slice(0, count).join("").normalize("NFC")}
              />
            ) : (
              <span className="text-muted-foreground">
                새 응답을 받아 보세요.
              </span>
            )}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          ref={start}
          disabled={!chunks.length}
          variant="secondary"
          size="sm"
          onClick={(event) => {
            if (running) {
              setStream({ count, phase: "stopped" })
            } else if (
              window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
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
