"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Popover } from "@/features/smlee/components/popover"

export default function Example({ sample }: { sample: string }) {
  const [open, set] = useState(false),
    [sort, choose] = useState("최근 등록순")
  const hover = sample === "hover-card"
  return (
    <div style={{ minHeight: 210 }}>
      <Popover
        mode={hover ? "preview" : "choice"}
        open={open}
        onOpen={set}
        trigger={hover ? "발표자 윤하늘" : sort}
        onSelect={choose}
        content={
          hover ? (
            <>
              <strong>윤하늘</strong>
              <span>도시의 새를 관찰하고 기록해요.</span>
              <ActionButton variant="secondary" onClick={() => set(false)}>
                닫기
              </ActionButton>
            </>
          ) : (
            ["최근 등록순", "가까운 순", "인기순"].map((x) => (
              <ActionButton key={x} variant="secondary" data-choice={x}>
                {sort === x ? "✓ " : ""}
                {x}
              </ActionButton>
            ))
          )
        }
      />
    </div>
  )
}
