"use client"

import { useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { TextShimmer } from "@/components/ui/chat-format"

export default function Example() {
  const region = useRef<HTMLDivElement>(null)
  const inView = useInView(region)
  const pageInView = usePageInView()
  const [phase, setPhase] = useState<"idle" | "active" | "done">("idle")
  const active = phase === "active"
  return (
    <div
      ref={region}
      className="grid w-[12em] max-w-full min-w-0 justify-items-start gap-3 text-sm"
    >
      <div role="status" className="w-full leading-6 font-medium">
        <TextShimmer className="w-full" active={active && inView && pageInView}>
          {active
            ? "응답을 준비하고 있어요…"
            : phase === "done"
              ? "준비를 마쳤어요."
              : "시작하면 답변을 준비해요."}
        </TextShimmer>
      </div>
      <Button
        size="sm"
        data-preview-playing={active ? "" : undefined}
        variant="secondary"
        onClick={() => setPhase(active ? "done" : "active")}
      >
        {active ? "완료 보기" : phase === "done" ? "다시 준비" : "준비 시작"}
      </Button>
    </div>
  )
}
