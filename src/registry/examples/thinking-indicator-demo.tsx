"use client"

import { useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { ThinkingIndicator } from "@/registry/transformed/components/thinking-indicator"

export default function ThinkingIndicatorDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const activeTab = usePageInView()
  const [playing, setPlaying] = useState(true)

  return (
    <div ref={ref} className="flex flex-col items-center gap-5">
      <ThinkingIndicator
        label="답변을 준비하고 있어요"
        play={playing && inView && activeTab}
      />
      <Button variant="outline" size="sm" onClick={() => setPlaying(!playing)}>
        {playing ? "멈추기" : "재생하기"}
      </Button>
    </div>
  )
}
