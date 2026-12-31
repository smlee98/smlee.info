"use client"

import { useState } from "react"

import { AcquisitionFlow } from "@/features/smlee/blocks/block-acquisition"

export default function Example() {
  const [period, setPeriod] = useState("이번 주")
  const sources = [
    { id: "direct", name: "직접 방문", visits: 180 },
    { id: "letter", name: "뉴스레터", visits: 90 },
    { id: "search", name: "검색", visits: 130 },
  ]
  const [picked, setPicked] = useState("")
  return (
    <div className="smlee-stack">
      <AcquisitionFlow
        sources={period === "이번 주" ? sources : []}
        period={period}
        onPeriod={(p) => {
          setPeriod(p)
          setPicked("")
        }}
        onSelect={setPicked}
      />
      {picked && (
        <p className="smlee-caption">
          방문 경로별 상세 기록을 확인할 수 있어요.
        </p>
      )}
    </div>
  )
}
