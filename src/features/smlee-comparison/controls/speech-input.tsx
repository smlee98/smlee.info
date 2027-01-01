"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check, Mic, Square, X } from "lucide-react"
import { Slot } from "radix-ui"

import { AudioPlayer, Waveform } from "./audio-player"
import { formatTime, samplePeaks } from "./audio-sample"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"
import styles from "./speech-input.module.css"
import { Textarea } from "./textarea"
import { cn } from "./utils"
import { voiceSample } from "./voice-sample"

const buttonVariants = cva(styles.button, {
  variants: {
    variant: {
      default: styles.primary,
      secondary: styles.secondary,
      destructive: styles.cancel,
    },
  },
  defaultVariants: { variant: "default" },
})

function VoiceButton({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      type="button"
      className={cn(buttonVariants({ variant, className }))}
      {...props}
    />
  )
}

type Stage =
  "idle" | "requesting" | "recording" | "finishing" | "review" | "saved"
type Capture = {
  request?: AbortController
  demo?: ReturnType<typeof voiceSample>
  stream?: MediaStream
  recorder?: MediaRecorder
  context?: AudioContext
  timer?: number
  start: number
  peaks: number[]
}

function release(capture: Capture) {
  capture.request?.abort()
  window.clearInterval(capture.timer)
  const recorder = capture.recorder
  if (recorder) {
    recorder.onstop = null
    recorder.onerror = null
    recorder.ondataavailable = null
    if (recorder.state !== "inactive") recorder.stop()
  }
  capture.stream?.getTracks().forEach((track) => {
    track.onended = null
    track.stop()
  })
  if (capture.context) void capture.context.close()
}

function microphoneError(reason: unknown, canUseSample: boolean) {
  if (reason instanceof DOMException) {
    if (reason.name === "NotAllowedError" || reason.name === "SecurityError")
      return "브라우저에서 마이크 사용을 허용한 뒤 다시 시도해 주세요."
    if (
      reason.name === "NotFoundError" ||
      reason.name === "OverconstrainedError"
    )
      return canUseSample
        ? "마이크가 없어요. 장치를 연결하거나 샘플로 녹음해 보세요."
        : "연결된 마이크가 없어요. 장치를 연결하고 다시 시도해 주세요."
    if (reason.name === "NotReadableError")
      return "마이크를 사용하는 다른 앱을 닫고 다시 시도해 주세요."
  }
  return "녹음을 시작할 수 없어요. 마이크 연결을 확인해 주세요."
}

function volume(analyser: AnalyserNode) {
  const buffer = new Uint8Array(analyser.fftSize)
  return () => {
    analyser.getByteTimeDomainData(buffer)
    const energy = buffer.reduce(
      (sum, value) => sum + ((value - 128) / 128) ** 2,
      0
    )
    return Math.min(1, Math.sqrt(energy / buffer.length) * 4)
  }
}

type SpeechInputProps = {
  mode?: "recording" | "demo" | "sample" | "devices"
  compact?: boolean
  onAccept?: (value: Blob | string) => void
}

export function SpeechInput({
  mode = "recording",
  compact = false,
  onAccept,
}: SpeechInputProps) {
  const sample = mode === "sample"
  const [demo, setDemo] = React.useState(mode === "demo")
  const [stage, setStage] = React.useState<Stage>(
    compact ? "recording" : "idle"
  )
  const [time, setTime] = React.useState(compact ? 8 : 0)
  const [peaks, setPeaks] = React.useState<number[]>(compact ? samplePeaks : [])
  const [error, setError] = React.useState("")
  const [recording, setRecording] = React.useState<Blob>()
  const [draft, setDraft] = React.useState("회의 안건을 정리해 주세요.")
  const [devices, setDevices] = React.useState<MediaDeviceInfo[]>([])
  const [device, setDevice] = React.useState("default")
  const capture = React.useRef<Capture | null>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const restoreFocus = React.useRef(false)
  const transcript = "다음 주 일정도 함께 확인해 주세요."
  const inProgress =
    stage === "recording" || stage === "requesting" || stage === "finishing"

  React.useEffect(
    () => () => {
      if (capture.current) release(capture.current)
      capture.current = null
    },
    []
  )

  React.useLayoutEffect(() => {
    if (!restoreFocus.current) return
    restoreFocus.current = false
    root.current
      ?.querySelector<HTMLElement>("[data-focus]")
      ?.focus({ preventScroll: true })
  }, [stage])

  function changeStage(next: Stage) {
    restoreFocus.current = !!root.current?.contains(document.activeElement)
    setStage(next)
  }

  function reset(message = "") {
    if (capture.current) release(capture.current)
    capture.current = null
    setTime(0)
    setPeaks([])
    setRecording(undefined)
    setError(message)
    changeStage("idle")
  }

  function track(current: Capture, readLevel: (elapsed: number) => number) {
    current.start = performance.now()
    const limit = current.demo?.duration ?? 60
    current.timer = window.setInterval(
      () => {
        if (capture.current !== current) return
        const elapsed = Math.min(
          limit,
          (performance.now() - current.start) / 1000
        )
        setTime(elapsed)
        current.peaks.push(readLevel(elapsed))
        setPeaks(current.peaks.slice(-48))
        if (elapsed >= limit) finish()
      },
      current.demo ? 60 : 100
    )
    changeStage("recording")
  }

  function finish() {
    const current = capture.current
    if (!current) return
    window.clearInterval(current.timer)
    if (current.demo) {
      const clip = current.demo.clip((performance.now() - current.start) / 1000)
      setTime(clip.duration)
      setRecording(clip.blob)
      setPeaks(clip.peaks)
    }
    if (!current.recorder) {
      capture.current = null
      changeStage("review")
      return
    }
    if (current.recorder.state === "inactive") return
    changeStage("finishing")
    current.recorder.stop()
  }

  async function start(useDemo = mode === "demo") {
    if (capture.current || compact) return
    const current: Capture = { start: 0, peaks: [] }
    capture.current = current
    setDemo(useDemo)
    setError("")
    setTime(0)
    setPeaks([])
    if (sample) {
      track(
        current,
        () => samplePeaks[current.peaks.length % samplePeaks.length]
      )
      return
    }
    if (useDemo) {
      changeStage("requesting")
      current.request = new AbortController()
      try {
        const response = await fetch("/smlee/samples/voice-memo.wav", {
          signal: current.request.signal,
        })
        if (!response.ok) throw new Error()
        const data = await response.arrayBuffer()
        if (capture.current !== current) return
        const voice = voiceSample(data)
        current.demo = voice
        track(current, (elapsed) =>
          voice.level(Math.max(0, elapsed - 0.06), elapsed)
        )
      } catch {
        if (capture.current === current)
          reset("음성 샘플을 불러오지 못했어요. 다시 시도해 주세요.")
      }
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      reset("이 브라우저에서는 마이크로 녹음할 수 없어요.")
      return
    }
    changeStage("requesting")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: device === "default" ? true : { deviceId: { exact: device } },
      })
      if (capture.current !== current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      current.stream = stream
      if (mode === "devices") {
        const available = await navigator.mediaDevices.enumerateDevices()
        if (capture.current !== current) return
        setDevices(
          available.filter(
            (item) =>
              item.kind === "audioinput" &&
              item.deviceId &&
              item.deviceId !== "default"
          )
        )
      }
      const recorder = new MediaRecorder(stream)
      current.recorder = recorder
      const chunks: Blob[] = []
      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data)
      }
      recorder.onerror = () => {
        if (capture.current === current)
          reset("녹음에 문제가 생겼어요. 다시 시도해 주세요.")
      }
      recorder.onstop = () => {
        if (capture.current !== current) return
        const blob = new Blob(chunks, { type: recorder.mimeType })
        if (!blob.size) {
          reset("녹음된 소리가 없어요. 다시 녹음해 주세요.")
          return
        }
        const duration = (performance.now() - current.start) / 1000
        release(current)
        capture.current = null
        setRecording(blob)
        setTime(duration)
        setPeaks(current.peaks)
        changeStage("review")
      }
      stream.getAudioTracks().forEach((track) => {
        track.onended = () => {
          if (capture.current === current)
            reset("마이크 연결이 끊겼어요. 다시 연결해 주세요.")
        }
      })
      let readLevel = () => 0
      if (window.AudioContext) {
        current.context = new AudioContext()
        const analyser = current.context.createAnalyser()
        analyser.fftSize = 512
        current.context.createMediaStreamSource(stream).connect(analyser)
        readLevel = volume(analyser)
      }
      recorder.start()
      track(current, readLevel)
    } catch (reason) {
      if (capture.current === current)
        reset(microphoneError(reason, mode === "devices"))
    }
  }

  function accept() {
    if (sample) {
      setDraft((text) => {
        const separator = text && !text.endsWith("\n") ? "\n" : ""
        return text + separator + transcript
      })
      onAccept?.(transcript)
      reset()
    } else if (recording) {
      onAccept?.(recording)
      changeStage("saved")
    }
  }

  const status = {
    idle: "",
    requesting: demo
      ? "음성 샘플을 불러오고 있어요."
      : "마이크 사용 권한을 확인하고 있어요.",
    recording: sample || demo ? "샘플 녹음 중" : "녹음 중",
    finishing: "녹음을 정리하고 있어요.",
    review: sample ? "샘플 문장" : "녹음 확인",
    saved: "음성 메모를 추가했어요.",
  }[stage]
  const livePeaks = Array.from(
    { length: 48 },
    (_, i) => peaks[peaks.length - 48 + i] ?? 0
  )
  const recordedPeaks = Array.from(
    { length: 48 },
    (_, i) => peaks[Math.floor((i * peaks.length) / 48)] ?? 0
  )

  return (
    <div
      ref={root}
      className={styles.input}
      data-slot="speech-input"
      data-compact={compact || undefined}
      role="group"
      aria-label={sample ? "받아쓰기" : "음성 입력"}
      onKeyDown={(event) => {
        if (event.key === "Escape" && (inProgress || stage === "review")) {
          event.preventDefault()
          reset()
        }
      }}
    >
      {sample && (
        <Textarea
          aria-label="초안"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={2}
        />
      )}
      {mode === "devices" && stage === "idle" && (
        <Select value={device} onValueChange={setDevice}>
          <SelectTrigger aria-label="마이크 선택">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">기본 마이크</SelectItem>
            {devices.map((item, index) => (
              <SelectItem key={item.deviceId} value={item.deviceId}>
                {item.label || "마이크 " + (index + 1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {stage === "idle" && (
        <div className={styles.row}>
          <VoiceButton
            data-focus
            className={styles.start}
            aria-label={sample ? "샘플 녹음 시작" : undefined}
            onClick={() => void start()}
          >
            <span className={styles.mic}>
              <Mic size={20} aria-hidden />
            </span>
            {mode === "demo"
              ? "샘플로 녹음"
              : sample
                ? "샘플 녹음"
                : "녹음 시작"}
          </VoiceButton>
          <span className={styles.limit}>
            {mode === "demo" ? "약 6초" : "최대 1분"}
          </span>
        </div>
      )}
      {inProgress && (
        <div className={styles.row}>
          <VoiceButton
            variant="secondary"
            data-focus={stage !== "recording" || undefined}
            aria-label="녹음 취소"
            onClick={() => reset()}
          >
            <X size={19} aria-hidden />
          </VoiceButton>
          {stage === "recording" && (
            <>
              <div className={styles.live}>
                <Waveform peaks={livePeaks} progress={1} />
              </div>
              <span className={styles.time}>
                {(sample || demo) && (
                  <span className={styles.sample}>샘플</span>
                )}
                {formatTime(time)}
              </span>
              <VoiceButton
                variant="destructive"
                data-focus
                aria-label="녹음 끝내기"
                onClick={finish}
              >
                <Square size={14} fill="currentColor" aria-hidden />
              </VoiceButton>
            </>
          )}
        </div>
      )}
      <span
        role="status"
        className={
          stage === "requesting" || stage === "finishing"
            ? styles.status
            : "sr-only"
        }
      >
        {status}
      </span>
      {error && (
        <span role="alert" className={styles.error}>
          {error}
        </span>
      )}
      {error && mode === "devices" && (
        <VoiceButton
          variant="secondary"
          className={styles.fallback}
          onClick={() => void start(true)}
        >
          샘플로 녹음
        </VoiceButton>
      )}
      {stage === "review" && sample && (
        <span className={styles.transcript}>{transcript}</span>
      )}
      {recording && (
        <AudioPlayer
          title={demo ? "음성 샘플" : undefined}
          source={recording}
          duration={time}
          peaks={recordedPeaks}
        />
      )}
      {(stage === "review" || stage === "saved") && (
        <div className={styles.actions}>
          <VoiceButton
            variant="secondary"
            data-focus={stage === "saved" || undefined}
            onClick={() => reset()}
          >
            {stage === "saved" ? "새 녹음" : "취소"}
          </VoiceButton>
          {stage === "review" && (
            <VoiceButton data-focus onClick={accept}>
              <Check size={17} aria-hidden />
              {sample ? "초안에 추가" : "메모에 추가"}
            </VoiceButton>
          )}
        </div>
      )}
    </div>
  )
}
