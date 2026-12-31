"use client"

import { useState } from "react"

import { FunnelFlow } from "@/features/smlee/blocks/block-funnel"

export default function Example() {
  const [picked, setPicked] = useState("")
  const series = [
    {
      device: "모바일",
      steps: [
        { name: "방문", count: 120 },
        { name: "인증", count: 90 },
        { name: "가입 완료", count: 45 },
      ],
    },
    {
      device: "데스크톱",
      steps: [
        { name: "방문", count: 48 },
        { name: "인증", count: 0 },
        { name: "가입 완료", count: 0 },
      ],
    },
  ]
  return (
    <div className="smlee-stack">
      <FunnelFlow
        series={series}
        onDevice={() => setPicked("")}
        onStep={setPicked}
      />
      {picked && (
        <p className="smlee-caption smlee-muted">
          {picked} 단계에서 이탈한 인원을 비교해 보세요.
        </p>
      )}
    </div>
  )
}
