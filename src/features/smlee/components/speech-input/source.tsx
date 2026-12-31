// Adapted from src/components/ui/voice-input.tsx
"use client"

import type { ComponentProps } from "react"
import { Mic } from "lucide-react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import { NativeSelect, NativeSelectOption } from "./device"
import type { SpeechInputProps } from "./props"

import "./style.css"

function formatTime(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0")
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
    <div data-slot="voice-visualizer" className={className} {...props}>
      <span data-slot="level-bars" aria-hidden>
        {values.map((sample, i) => (
          <span
            key={i}
            style={{ transform: "scaleY(" + (0.1 + 0.9 * sample) + ")" }}
          />
        ))}
      </span>
      <span role="status">
        {statusLabel ??
          (status === "connecting"
            ? "연결 중…"
            : status === "recording"
              ? "녹음 중"
              : "대기")}
      </span>
      {seconds !== null && <span>{formatTime(seconds)}</span>}
    </div>
  )
}
export { VoiceVisualizer }

export function SpeechInput({
  devices,
  deviceId,
  onDevice,
  onStart,
  onCancel,
  onAccept,
  level,
  transcript,
  elapsed,
  state,
}: SpeechInputProps) {
  const active = state === "recording"
  return (
    <div
      className="smlee-speech-input"
      onKeyDown={(e) => {
        if (e.key === "Escape" && active) onCancel()
      }}
    >
      <NativeSelect
        className="smlee-input"
        aria-label="마이크"
        value={deviceId}
        disabled={active || !devices.length}
        onChange={(e) => onDevice(e.target.value)}
      >
        {devices.map((x) => (
          <NativeSelectOption key={x.id} value={x.id}>
            {x.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {active ? (
        <>
          <VoiceVisualizer
            status="recording"
            seconds={elapsed}
            level={level}
            className="smlee-speech-input-signal"
          />
          <p>{transcript || "말씀해 주세요."}</p>
          <div className="smlee-row">
            <Action variant="secondary" onClick={onCancel}>
              취소
            </Action>
            <Action
              variant="default"
              disabled={!transcript}
              onClick={() => onAccept(transcript)}
            >
              문장 넣기
            </Action>
          </div>
        </>
      ) : state === "denied" || state === "empty" ? (
        <p role="alert">
          {state === "empty"
            ? "연결된 마이크가 없어요."
            : "마이크 사용 권한을 확인해 주세요."}
        </p>
      ) : (
        <Action variant="default" onClick={onStart}>
          <Mic size={20} />
          녹음 시작
        </Action>
      )}
    </div>
  )
}
