"use client"

import { useEffect, useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { PromptInput } from "@/components/ui/chat-input"
import {
  MicSelector,
  SpeechInput,
  VoiceVisualizer,
  type SpeechAdapter,
} from "@/components/ui/voice-input"
import { Button } from "@/components/sml/button"

const adapter: SpeechAdapter = {
  start() {
    let cancel: (() => void) | undefined
    return {
      finish: () =>
        new Promise<string>((resolve) => {
          const timer = window.setTimeout(
            () => resolve("오늘 논의한 내용을 정리해 줘."),
            340
          )
          cancel = () => {
            window.clearTimeout(timer)
            resolve("")
          }
        }),
      cancel: () => cancel?.(),
    }
  },
}
const devices = [
  { id: "internal", label: "내장 마이크" },
  { id: "headset", label: "헤드셋 마이크" },
  { id: "studio", label: "스튜디오 마이크" },
]
export function Dictation({
  initial = "speech",
}: { initial?: "speech" | "mic" | "wave" } = {}) {
  const [device, setDevice] = useState("internal")
  const [mode, setMode] = useState<"devices" | "empty" | "blocked">("devices")
  const region = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const inView = useInView(region)
  const pageInView = usePageInView()
  const [running, setRunning] = useState(false)
  const [frames, setFrames] = useState(0)
  useEffect(() => {
    if (!running || !inView || !pageInView) return
    const id = window.setInterval(() => {
      setFrames(++frame.current)
      if (frame.current === 64) setRunning(false)
    }, 125)
    return () => window.clearInterval(id)
  }, [inView, pageInView, running])

  const [text, setText] = useState("")
  const draft = useRef<HTMLTextAreaElement>(null)
  const [recording, setRecording] = useState(false)
  const [sent, setSent] = useState("")
  return (
    <div ref={region} className="grid w-full max-w-lg gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <MicSelector
          className="justify-items-center"
          level={
            device === "internal" ? 0.3 : device === "headset" ? 0.55 : 0.85
          }
          onDisconnect={() => setDevice("")}
          devices={mode === "devices" ? devices : []}
          value={device}
          onValueChange={setDevice}
          onRequest={
            mode === "blocked"
              ? async () => {
                  throw new Error("예제 권한 제한")
                }
              : undefined
          }
        />
        {initial === "mic" && (
          <div className="flex flex-wrap justify-center gap-1">
            {(
              [
                ["devices", "기기 있음"],
                ["empty", "기기 없음"],
                ["blocked", "권한 제한"],
              ] as const
            ).map(([value, label]) => (
              <Button
                key={value}
                size="sm"
                variant={mode === value ? "secondary" : "ghost"}
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
              >
                {label}
              </Button>
            ))}
          </div>
        )}
      </div>
      {initial === "wave" && (
        <>
          <VoiceVisualizer
            level={running ? Math.abs(Math.sin(frames / 4)) * 0.9 : 0}
            seconds={frames / 8}
            status={running ? "recording" : "idle"}
          />
          <Button
            type="button"
            variant="secondary"

            className="min-w-32 px-4"
            onClick={() => {
              if (!running) {
                frame.current = 0
                setFrames(0)
              }
              setRunning(!running)
            }}
          >
            {running ? "샘플 중지" : "샘플 신호 재생"}
          </Button>
        </>
      )}
      {recording && (
        <VoiceVisualizer
          status="recording"
          level={
            device === "internal" ? 0.3 : device === "headset" ? 0.55 : 0.85
          }
        />
      )}
      <PromptInput
        inputRef={draft}
        sendDisabled={recording}
        className={recording ? "[&_button[type=submit]]:ms-3" : undefined}
        value={text}
        onValueChange={setText}
        onSend={(v) => {
          setSent(v)
          setText("")
        }}
        tools={
          <SpeechInput
            adapter={adapter}
            disabled={mode !== "devices" || !device}
            onActivityChange={setRecording}
            onTranscript={(v) => {
              setText((x) => [x, v].filter(Boolean).join(" "))
              draft.current?.focus({ preventScroll: true })
            }}
          />
        }
      />
      <p
        role="status"
        className="text-[13px] wrap-anywhere text-muted-foreground"
      >
        {sent
          ? "로컬 입력: " + sent
          : "샘플 문장으로 동작해요. 실제 녹음은 하지 않아요."}
      </p>
    </div>
  )
}
