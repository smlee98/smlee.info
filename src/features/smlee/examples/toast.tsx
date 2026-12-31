"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Toast } from "@/features/smlee/components/toast"

export default function Example({
  sample,
  effect,
}: {
  sample: string
  effect?: string
}) {
  const [archived, set] = useState<string[]>([]),
    [alerts, notify] = useState<string[]>([])
  function undo(name: string) {
    notify((list) => list.filter((item) => item !== name))
    set((a) => a.filter((x) => x !== name))
  }
  return (
    <div className="smlee-stack">
      {["발표 원고", "회의록"].map((name) => (
        <div className="smlee-row" key={name}>
          <span style={{ flex: 1 }}>{name}</span>
          <ActionButton
            variant="secondary"
            onClick={() => {
              if (archived.includes(name)) undo(name)
              else {
                set((a) => [...a, name])
                notify((a) => [...a.filter((x) => x !== name), name])
              }
            }}
          >
            {archived.includes(name) ? "복원" : "보관"}
          </ActionButton>
        </div>
      ))}
      {alerts.map((name) => (
        <Toast
          key={name}
          id={name}
          message={name + (name === "회의록" ? "을" : "를") + " 보관했어요."}
          variant={
            sample === "check-result" && effect !== "CheckPop"
              ? "result"
              : "check"
          }
          onDismiss={() => notify((a) => a.filter((x) => x !== name))}
          onUndo={async () => undo(name)}
        />
      ))}
    </div>
  )
}
