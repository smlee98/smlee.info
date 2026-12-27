"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { MicSelector } from "@/components/ui/voice-input"

const devices = [
  { id: "internal", label: "내장 마이크" },
  { id: "headset", label: "헤드셋 마이크" },
  { id: "studio", label: "스튜디오 마이크" },
]
export default function Example() {
  const [device, setDevice] = useState("internal")
  const [mode, setMode] = useState<"devices" | "empty" | "blocked">("devices")
  return (
    <div className="grid w-full max-w-xs justify-items-center gap-3 text-center">
      <MicSelector
        className="justify-items-center"
        level={device === "internal" ? 0.3 : device === "headset" ? 0.55 : 0.85}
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
            size="xs"
            variant={mode === value ? "secondary" : "ghost"}
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        예제 기기예요. 권한을 요청하지 않아요.
      </p>
    </div>
  )
}
