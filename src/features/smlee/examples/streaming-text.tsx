"use client"

import { useEffect, useState } from "react"

import { ResponseStatus } from "@/features/smlee/components/streaming-text"

export default function Example({ sample }: { sample: string }) {
  const [i, set] = useState(0),
    [paused, pause] = useState(false)
  const words = [
    "도착한 뒤",
    " 2번 출구에서",
    " 시내버스를 타세요.",
    " 강변 정류장에서",
    " 5분만 걸으면",
    " 미술관이 나와요.",
  ]
  useEffect(() => {
    if (paused || i >= words.length) return
    const t = setTimeout(() => set(i + 1), i === 0 ? 1500 : 450)
    return () => clearTimeout(t)
  }, [paused, i, words.length])
  return (
    <div
      className="smlee-stack"
      data-response={sample}
      data-waiting={!i && !paused}
    >
      <strong>
        {sample === "thinking-indicator"
          ? "경로 찾기"
          : sample === "text-shimmer"
            ? "안내문 준비"
            : "환승 안내"}
      </strong>
      <ResponseStatus
        text={words.slice(0, i).join("")}
        phase={
          paused
            ? "paused"
            : i === 0
              ? "waiting"
              : i >= words.length
                ? "done"
                : "reading"
        }
        onPause={() => pause(true)}
        onReplay={() => {
          set(0)
          pause(false)
        }}
      />
    </div>
  )
}
