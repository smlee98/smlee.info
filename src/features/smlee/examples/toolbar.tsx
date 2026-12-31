"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Toolbar } from "@/features/smlee/components/toolbar"

export default function Example({ sample }: { sample: string }) {
  const [bold, set] = useState(false),
    [center, align] = useState(false),
    [selected, choose] = useState(true),
    [archived, save] = useState(false)
  const action = sample === "action-bar"
  return (
    <div className="smlee-stack">
      <Toolbar
        items={
          action
            ? [{ id: "archive", label: "보관" }]
            : [
                { id: "bold", label: "굵게", active: bold },
                { id: "center", label: "가운데", active: center },
              ]
        }
        count={action ? Number(selected) : undefined}
        onClear={action ? () => choose(false) : undefined}
        onAction={(id) => {
          if (id === "archive") {
            save(true)
            choose(false)
          } else if (id === "bold") set(!bold)
          else align(!center)
        }}
      />
      <ActionButton
        variant="secondary"
        aria-pressed={selected}
        onClick={() => choose(!selected)}
        style={{
          fontWeight: bold ? 800 : 500,
          justifyContent: center ? "center" : "flex-start",
        }}
      >
        {archived ? "보관함 · " : ""}저녁 바람이 불어와요
      </ActionButton>
      {archived && (
        <ActionButton
          onClick={() => {
            save(false)
            choose(true)
          }}
        >
          되돌리기
        </ActionButton>
      )}
    </div>
  )
}
