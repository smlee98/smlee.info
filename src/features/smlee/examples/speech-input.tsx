"use client"

import { useEffect, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { TextInput } from "@/features/smlee/components/input"
import { SpeechInput } from "@/features/smlee/components/speech-input"

export default function Example({ sample }: { sample: string }) {
  const [mode, set] = useState<"idle" | "recording" | "denied" | "empty">(
      "idle"
    ),
    [time, tick] = useState(0),
    [draft, edit] = useState("회의 제목"),
    [device, change] = useState("1"),
    [silent, mute] = useState(false)
  useEffect(() => {
    if (mode !== "recording") return
    const timer = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(timer)
  }, [mode])
  return (
    <div className="smlee-stack">
      <TextInput
        aria-label="초안"
        value={draft}
        onChange={(e) => edit(e.target.value)}
      />
      <SpeechInput
        devices={
          mode === "empty"
            ? []
            : [
                { id: "1", name: "기본 마이크" },
                { id: "2", name: "외장 마이크" },
              ]
        }
        deviceId={device}
        onDevice={change}
        state={mode}
        elapsed={time}
        level={silent ? 0 : Math.abs(Math.sin(time + 1))}
        transcript={time > 0 ? "다음 주 일정 검토" : ""}
        onStart={() => {
          tick(0)
          set("recording")
        }}
        onCancel={() => set("idle")}
        onAccept={(text) => {
          edit(draft + " · " + text)
          set("idle")
        }}
      />
      {sample === "voice-visualizer" && mode === "recording" && (
        <ActionButton variant="secondary" onClick={() => mute(!silent)}>
          {silent ? "음성 입력" : "무음"}
        </ActionButton>
      )}
      {sample === "mic-selector" && mode !== "recording" && (
        <div className="smlee-row">
          <ActionButton variant="secondary" onClick={() => set("denied")}>
            권한 거부
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => set("empty")}>
            장치 없음
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => set("idle")}>
            다시 연결
          </ActionButton>
        </div>
      )}
    </div>
  )
}
