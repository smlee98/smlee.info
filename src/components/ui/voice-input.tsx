"use client"

import { useEffect, useId, useRef, useState, type ComponentProps } from "react"
import { Mic, Square, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatTime, Waveform } from "@/components/ui/audio-player"
import type {
  SpeechAdapter,
  SpeechSession,
} from "@/components/ui/browser-speech-adapter"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type MicOption = { id: string; label: string }
function MicSelector({
  devices,
  value,
  onValueChange,
  onRequest,
  className,
}: {
  devices: MicOption[]
  value: string
  onValueChange: (id: string) => void
  onRequest?: () => Promise<void> | void
  className?: string
}) {
  const pending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const id = useId()
  const request = async () => {
    if (!onRequest || pending.current) return
    pending.current = true
    setBusy(true)
    setError(false)
    try {
      await onRequest()
    } catch {
      setError(true)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  return (
    <div
      className={cn("grid min-w-0 gap-1.5", className)}
      data-slot="mic-selector"
    >
      <Select
        value={devices.some((d) => d.id === value) ? value : ""}
        onValueChange={onValueChange}
        disabled={busy || !devices.length}
      >
        <SelectTrigger
          aria-label="마이크 선택"
          aria-describedby={error ? id : undefined}
          className="max-w-full gap-2 rounded-full bg-card"
        >
          <Mic className="size-4 shrink-0" />
          <SelectValue placeholder="선택할 마이크가 없어요" />
        </SelectTrigger>
        <SelectContent>
          {devices.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {onRequest && (
        <Button
          type="button"
          size="xs"
          variant="ghost"
          loading={busy}
          onClick={() => void request()}
        >
          마이크 찾기
        </Button>
      )}
      {error && (
        <p role="status" id={id} className="text-xs text-destructive">
          마이크에 접근하지 못했어요.
        </p>
      )}
    </div>
  )
}

function SpeechInput({
  adapter,
  onTranscript,
  disabled,
  className,
}: {
  adapter: SpeechAdapter
  onTranscript: (text: string) => void
  disabled?: boolean
  className?: string
}) {
  const active = useRef<{
    controller: AbortController
    session?: SpeechSession
    finishing: boolean
  } | null>(null)
  const [status, setStatus] = useState<
    "idle" | "connecting" | "recording" | "ready" | "finishing"
  >("idle")
  const [error, setError] = useState("")
  useEffect(
    () => () => {
      const entry = active.current
      active.current = null
      entry?.controller.abort()
      entry?.session?.cancel()
    },
    []
  )
  const cancel = () => {
    const entry = active.current
    active.current = null
    entry?.controller.abort()
    entry?.session?.cancel()
    setStatus("idle")
  }
  const start = async () => {
    if (active.current || disabled) return
    const entry = {
      controller: new AbortController(),
      session: undefined as SpeechSession | undefined,
      finishing: false,
    }
    active.current = entry
    setError("")
    setStatus("connecting")
    try {
      const session = await adapter.start(entry.controller.signal)
      if (active.current !== entry) {
        session.cancel()
        return
      }
      entry.session = session
      setStatus("recording")
      void session.captureEnded?.then(
        () => {
          if (active.current === entry && !entry.finishing) setStatus("ready")
        },
        () => {
          if (active.current !== entry || entry.finishing) return
          cancel()
          setError("녹음을 완료하지 못했어요.")
        }
      )
    } catch {
      if (active.current === entry) {
        active.current = null
        setStatus("idle")
        setError("녹음을 시작하지 못했어요. 마이크 설정을 확인해 주세요.")
      }
    }
  }
  const finish = async () => {
    const entry = active.current
    if (
      !entry?.session ||
      entry.finishing ||
      (status !== "recording" && status !== "ready")
    )
      return
    entry.finishing = true
    setStatus("finishing")
    try {
      const transcript = await entry.session.finish()
      if (active.current === entry && transcript.trim())
        onTranscript(transcript)
    } catch {
      if (active.current === entry) setError("녹음을 처리하지 못했어요.")
    } finally {
      if (active.current === entry) {
        active.current = null
        entry.controller.abort()
        entry.session.cancel()
        setStatus("idle")
      }
    }
  }
  return (
    <div
      data-slot="speech-input"
      className={cn("flex min-w-0 flex-wrap items-center gap-1", className)}
    >
      {status === "idle" ? (
        <Button
          type="button"
          variant="tertiary"
          size="icon-sm"
          disabled={disabled}
          aria-label="녹음 시작"
          onClick={() => void start()}
        >
          <Mic />
        </Button>
      ) : (
        <>
          <span className="text-xs text-muted-foreground" role="status">
            {status === "connecting"
              ? "연결 중…"
              : status === "recording"
                ? "녹음 중"
                : status === "ready"
                  ? "녹음을 마쳤어요."
                  : "변환 중…"}
          </span>
          <Button
            type="button"
            size="icon-sm"
            disabled={status !== "recording" && status !== "ready"}
            aria-label="녹음 완료"
            onClick={() => void finish()}
          >
            <Square />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label="녹음 취소"
            onClick={cancel}
          >
            <X />
          </Button>
        </>
      )}
      {error && (
        <p className="basis-full text-xs text-destructive" role="status">
          {error}
        </p>
      )}
    </div>
  )
}

function VoiceVisualizer({
  level = 0,
  seconds = 0,
  status = "idle",
  className,
  ...props
}: ComponentProps<"div"> & {
  level?: number
  seconds?: number
  status?: "idle" | "connecting" | "recording"
}) {
  const normalized = Number.isFinite(level)
    ? Math.min(1, Math.max(level, 0))
    : 0
  const amplitude = status === "recording" ? normalized : 0
  const values = [
    0.3, 0.47, 0.44, 0.7, 0.62, 0.9, 0.73, 1, 0.66, 0.8, 0.51, 0.39,
  ].map((f) => f * amplitude)
  return (
    <div
      data-slot="voice-visualizer"
      className={cn(
        "flex min-w-0 items-center gap-2 rounded-full border bg-card px-2 py-1 shadow-xs",
        className
      )}
      {...props}
    >
      <Waveform samples={values} className="h-6 w-18 bg-transparent px-1" />
      <span className="text-xs font-medium" role="status">
        {status === "connecting"
          ? "연결 중…"
          : status === "recording"
            ? "녹음 중"
            : "대기"}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatTime(seconds)}
      </span>
    </div>
  )
}
export { MicSelector, SpeechInput, VoiceVisualizer }
export { createBrowserSpeechAdapter } from "@/components/ui/browser-speech-adapter"
export type { MicOption, SpeechAdapter, SpeechSession }
