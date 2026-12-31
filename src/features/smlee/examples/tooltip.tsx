"use client"

import { useState } from "react"
import { Repeat } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"
import { Tooltip } from "@/features/smlee/components/tooltip"

export default function Example() {
  const [repeat, set] = useState(false)
  return (
    <div className="smlee-row" style={{ paddingBlock: 44 }}>
      <Tooltip label="반복 재생" shortcut="R">
        <ActionButton
          variant="icon"
          aria-label="반복 재생"
          aria-pressed={repeat}
          onClick={() => set(!repeat)}
          onKeyDown={(e) => {
            if (e.key === "r") set(!repeat)
          }}
        >
          <Repeat />
        </ActionButton>
      </Tooltip>
      <span>첫 번째 악장 · {repeat ? "반복" : "한 번만 재생"}</span>
    </div>
  )
}
