"use client"

import { useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { ThinkingIndicator } from "@/registry/components/thinking-indicator"

export default function ThinkingIndicatorDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const activeTab = usePageInView()
  const [phase, setPhase] = useState<"idle" | "running" | "answered">("idle")
  const playing = phase === "running"

  return (
    <div ref={ref} className="flex flex-col items-center gap-5">
      <ThinkingIndicator
        label={
          phase === "idle" ? "다음 회의는 언제예요?" : "답변을 준비하고 있어요"
        }
        play={playing && inView && activeTab}
        response={
          phase === "answered" ? "다음 회의는 오후 2시예요." : undefined
        }
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => setPhase(playing ? "answered" : "running")}
      >
        {playing ? "답변 보기" : phase === "answered" ? "다시 준비" : "재생"}
      </Button>
    </div>
  )
}
