"use client"

import { useState } from "react"
import { FileText, Pin } from "lucide-react"

import { Menu } from "@/features/smlee/components/dropdown"

export default function Example({ sample }: { sample: string }) {
  const [anchor, set] = useState<{ x: number; y: number }>()
  const [pin, toggle] = useState(false)
  const [saved, archive] = useState(false)
  const [sort, order] = useState(false)
  const files = ["영수증.pdf", "가계부.xlsx"]
  return (
    <div className="smlee-stack">
      <strong>{saved ? "보관함" : "수입과 지출"}</strong>
      {(sort ? [...files].reverse() : files)
        .filter((f) => !saved || f === files[0])
        .map((f) => (
          <div
            key={f}
            className="smlee-row"
            style={{ minHeight: 62 }}
            onContextMenu={(e) => {
              if (f === files[0] && sample === "context-menu") {
                e.preventDefault()
                set({ x: e.clientX, y: e.clientY })
              }
            }}
          >
            <FileText size={18} />
            <span style={{ flex: 1 }}>{f}</span>
            {f === files[0] && (
              <>
                {pin && <Pin size={18} />}
                <Menu
                  label="영수증 메뉴"
                  anchor={anchor}
                  items={[
                    { id: "pin", label: "상단 고정", checked: pin },
                    { id: "sort", label: "이름 역순", checked: sort },
                    { id: "move", label: saved ? "복원" : "보관" },
                  ]}
                  onChoose={(id) => {
                    set(undefined)
                    if (id === "pin") toggle(!pin)
                    if (id === "sort") order(!sort)
                    if (id === "move") archive(!saved)
                  }}
                />
              </>
            )}
          </div>
        ))}
    </div>
  )
}
