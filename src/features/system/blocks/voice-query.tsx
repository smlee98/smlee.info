"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ArrowUp, AudioLines } from "lucide-react"

import { useMediaQuery } from "@/hooks/use-media-query"
import { useSingleRequest } from "@/hooks/use-single-request"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  MicSelector,
  SpeechInput,
  VoiceVisualizer,
  type SpeechAdapter,
} from "@/components/ui/voice-input"

const devices = [
  { id: "built-in", label: "내장 마이크" },
  { id: "headset", label: "헤드셋 마이크" },
]

type Capture = "idle" | "recording" | "converting"
function Meter({ phase, review }: { phase: Capture; review: boolean }) {
  const recording = phase === "recording"
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const meter = useRef<HTMLDivElement>(null)
  const since = useRef<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [level, setLevel] = useState(0.62)
  useEffect(() => {
    if (!recording) return
    const start = since.current ?? performance.now()
    since.current = start
    const timer = window.setInterval(
      () => {
        const ms = performance.now() - start
        setElapsed(ms)
        if (!reduced && !meter.current?.closest('[data-ui-motion="reduce"]'))
          setLevel(0.62 + 0.3 * Math.sin(ms / 190))
      },
      reduced ? 1000 : 140
    )
    return () => window.clearInterval(timer)
  }, [recording, reduced])
  return (
    <VoiceVisualizer
      aria-hidden
      ref={meter}
      status={recording ? "recording" : "idle"}
      statusLabel={
        phase === "converting"
          ? "변환 중"
          : !recording && review
            ? "질문 검토"
            : undefined
      }
      level={level}
      seconds={phase === "idle" ? null : Math.floor(elapsed / 1000)}
      className="justify-center border-none bg-transparent p-0 shadow-none"
    />
  )
}

export default function Example({
  onSend,
}: {
  onSend?: (question: string) => void | Promise<void>
} = {}) {
  const id = useId()
  const [device, setDevice] = useState(devices[0].id)
  const [phase, setPhase] = useState<Capture>("idle")
  const recording = phase !== "idle"
  const [text, setText] = useState("")
  const [sent, setSent] = useState("")
  const { pending, run } = useSingleRequest()
  const [error, setError] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)

  // This preview never requests permission or opens an audio stream.
  const demo: SpeechAdapter = {
    start(signal) {
      setPhase("recording")
      setError(false)
      return {
        finish: () =>
          new Promise<string>((resolve) => {
            setPhase("converting")
            const timer = window.setTimeout(() => {
              signal.removeEventListener("abort", stop)
              resolve("이번 주 회의에서 정한 할 일을 정리해 줘.")
            }, 460)
            function stop() {
              window.clearTimeout(timer)
              resolve("")
            }
            signal.addEventListener("abort", stop, { once: true })
          }),
        cancel: () => setPhase("idle"),
      }
    },
  }
  function review(transcript: string) {
    setText((current) =>
      [current.trimEnd(), transcript].filter(Boolean).join(" ")
    )
    input.current?.focus({ preventScroll: true })
  }
  async function send() {
    const question = text.trim()
    if (!question || recording || pending) return
    setError(false)
    const origin = document.activeElement
    const result = await run(() => onSend?.(question))
    if (!result) return
    if (result.ok) {
      setSent(question)
      setText("")
      if (
        document.activeElement === document.body ||
        document.activeElement === origin
      )
        input.current?.focus({ preventScroll: true })
    } else setError(true)
  }
  return (
    <section
      data-block-preview="voice-query"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[42rem] text-sm"
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <AudioLines className="size-4" aria-hidden />
        </span>
        <h3 id={id} className="flex-1 text-base/5 font-semibold tracking-tight">
          음성으로 질문하기
        </h3>
        <Badge variant="secondary">시연</Badge>
      </header>
      <p className="mt-3 text-[13px]/5 break-keep text-muted-foreground">
        실제 마이크를 켜지 않고 예시 문장으로 체험해요.
      </p>
      <div className="my-4 flex flex-col items-center justify-between gap-4 rounded-2xl bg-muted/50 p-3 @min-[32rem]:flex-row">
        <div
          inert={recording || pending}
          className="max-w-full inert:opacity-60"
        >
          <MicSelector
            devices={devices}
            value={device}
            onValueChange={setDevice}
          />
        </div>
        <Meter
          key={recording ? "take" : "ready"}
          phase={phase}
          review={!!text.trim()}
        />
        <SpeechInput
          adapter={demo}
          disabled={pending}
          onTranscript={review}
          className="justify-center [&_button]:rounded-full [&>span]:sr-only"
        />
      </div>
      <div role="status" className="mb-3 empty:hidden">
        {sent && (
          <p className="ms-auto w-fit max-w-full rounded-2xl rounded-ee-md bg-muted px-3 py-2 text-[13px]/5 wrap-anywhere whitespace-pre-wrap">
            <span className="sr-only">보낸 질문: </span>
            {sent}
          </p>
        )}
      </div>
      <div className="rounded-2xl border border-input/70 p-2 focus-within:border-[var(--ui-focus,var(--ring))]">
        <Textarea
          ref={input}
          value={text}
          aria-label="질문 내용"
          placeholder="직접 입력하거나 예시 문장을 다듬어 주세요."
          readOnly={pending || recording}
          onChange={(e) => {
            setText(e.target.value)
            setError(false)
          }}
          className="max-h-40 resize-none border-0 bg-transparent px-1.5 py-1 shadow-none focus-visible:ring-0"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="ps-1.5 text-xs break-keep text-muted-foreground">
            {phase === "converting"
              ? "예시 문장으로 바꾸는 중이에요."
              : recording
                ? "녹음을 마치면 글로 바뀌어요."
                : "확인 후 보내세요."}
          </span>
          <Button
            type="button"
            size="icon-sm"
            aria-label="질문 보내기"
            disabled={!text.trim() || recording}
            loading={pending}
            onClick={() => void send()}
            className="rounded-full"
          >
            <ArrowUp aria-hidden />
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          질문을 보내지 못했어요. 다시 시도해 주세요.
        </p>
      )}
    </section>
  )
}
