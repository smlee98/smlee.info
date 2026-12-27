"use client"

import { useEffect, useId, useRef, useState, type ComponentProps } from "react"
import { Mic, Square, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { useSingleRequest } from "@/hooks/use-single-request"
import { formatTime } from "@/components/ui/audio-player"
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
function MicPermission({ request }: { request: () => Promise<void> | void }) {
  const { pending, run } = useSingleRequest()
  const [error, setError] = useState(false)
  const id = useId()
  return (
    <>
      <Button
        type="button"
        size="xs"
        variant="ghost"
        aria-describedby={error ? id : undefined}
        loading={pending}
        onClick={async () => {
          setError(false)
          const result = await run(request)
          if (result && !result.ok) setError(true)
        }}
      >
        마이크 찾기
      </Button>
      {error && (
        <p
          role="status"
          id={id}
          className="text-xs text-[var(--ui-error-text,var(--destructive))]"
        >
          마이크에 접근하지 못했어요. 권한을 확인해 주세요.
        </p>
      )}
    </>
  )
}

function MicSelector({
  devices,
  value,
  onValueChange,
  onRequest,
  onDisconnect,
  level,
  className,
}: {
  devices: MicOption[]
  value: string
  onValueChange: (id: string) => void
  onRequest?: () => Promise<void> | void
  onDisconnect?: (id: string) => void
  level?: number
  className?: string
}) {
  const available = devices.some((device) => device.id === value)
  const strength =
    level != null && Number.isFinite(level)
      ? Math.sqrt(Math.max(0, Math.min(1, level)))
      : 0
  const previous = useRef(available ? value : undefined)
  useEffect(() => {
    const old = previous.current
    previous.current = available ? value : undefined
    if (old && !devices.some((device) => device.id === old)) onDisconnect?.(old)
  }, [devices, value, onDisconnect, available])
  return (
    <div
      className={cn("grid min-w-0 gap-1.5", className)}
      data-slot="mic-selector"
    >
      <Select
        value={available ? value : ""}
        onValueChange={onValueChange}
        disabled={!devices.length}
      >
        <SelectTrigger
          aria-label="마이크 선택"
          className="max-w-full gap-2 rounded-full bg-card"
        >
          <Mic className="size-4 shrink-0" />
          <SelectValue
            placeholder={
              devices.length
                ? "마이크를 선택해 주세요"
                : onRequest
                  ? "마이크 권한 필요"
                  : "연결된 마이크가 없어요"
            }
          />
          {level !== undefined && available && (
            <span
              className="flex h-4 shrink-0 items-center gap-0.5 text-[color:var(--ui-secondary-fg,var(--foreground))]"
              aria-hidden
              data-slot="mic-level"
            >
              {[0.35, 0.7, 1, 0.55, 0.25].map((scale) => (
                <span
                  key={scale}
                  className="w-0.5 rounded-full bg-current motion-safe:transition-[height]"
                  style={{
                    height: 2 + scale * 12 * strength,
                  }}
                />
              ))}
            </span>
          )}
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
        <MicPermission
          key={JSON.stringify([value, ...devices.map((d) => d.id)])}
          request={onRequest}
        />
      )}
    </div>
  )
}

function SpeechInput({
  adapter,
  onTranscript,
  onActivityChange,
  disabled,
  className,
}: {
  adapter: SpeechAdapter
  onTranscript: (text: string) => void
  onActivityChange?: (active: boolean) => void
  disabled?: boolean
  className?: string
}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const action = useRef<HTMLButtonElement>(null)
  const restore = useRef(false)
  const active = useRef<{
    controller: AbortController
    session?: SpeechSession
    finishing: boolean
  } | null>(null)
  const [status, setStatus] = useState<
    "idle" | "connecting" | "recording" | "ready" | "finishing"
  >("idle")
  const [error, setError] = useState("")
  useEffect(() => {
    onActivityChange?.(status !== "idle")
    if (!restore.current) return
    if (status === "recording" || status === "idle") {
      restore.current = false
      if (document.activeElement === document.body)
        (status === "idle" ? trigger : action).current?.focus({
          preventScroll: true,
        })
    }
  }, [status, onActivityChange])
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
    restore.current = true
    const entry = active.current
    active.current = null
    entry?.controller.abort()
    entry?.session?.cancel()
    setStatus("idle")
  }
  const start = async () => {
    if (active.current || disabled) return
    restore.current = true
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
    restore.current = true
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
          ref={trigger}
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
            ref={action}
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
  statusLabel,
  className,
  ...props
}: ComponentProps<"div"> & {
  level?: number
  seconds?: number | null
  status?: "idle" | "connecting" | "recording"
  statusLabel?: string
}) {
  const normalized = Number.isFinite(level)
    ? Math.min(1, Math.max(level, 0))
    : 0
  const amplitude = status === "recording" ? Math.pow(normalized, 1.3) : 0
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
      <span
        data-slot="level-bars"
        aria-hidden
        className="grid h-6 w-18 auto-cols-fr grid-flow-col items-center justify-items-center gap-0.5 px-1"
      >
        {values.map((sample, i) => (
          <span
            key={i}
            className={cn(
              "h-5 w-0.5 rounded-full bg-current motion-safe:transition-transform motion-safe:ease-out",
              status === "recording" ? "duration-100" : "duration-200"
            )}
            style={{ transform: "scaleY(" + (0.1 + 0.9 * sample) + ")" }}
          />
        ))}
      </span>
      <span className="text-xs font-medium" role="status">
        {statusLabel ??
          (status === "connecting"
            ? "연결 중…"
            : status === "recording"
              ? "녹음 중"
              : "대기")}
      </span>
      {seconds !== null && (
        <span className="text-xs text-muted-foreground tabular-nums">
          {formatTime(seconds)}
        </span>
      )}
    </div>
  )
}
export { MicSelector, SpeechInput, VoiceVisualizer }
export { createBrowserSpeechAdapter } from "@/components/ui/browser-speech-adapter"
export type { MicOption, SpeechAdapter, SpeechSession }
