"use client"

import { useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { TextShimmer } from "@/components/ui/chat-format"

export default function Example() {
  const region = useRef<HTMLDivElement>(null)
  const inView = useInView(region)
  const pageInView = usePageInView()
  const [active, setActive] = useState(false)
  return (
    <div
      ref={region}
      className="grid min-w-0 justify-items-start gap-3 text-sm"
    >
      <div role="status" className="leading-6 font-medium">
        <TextShimmer active={active && inView && pageInView}>
          {active ? "응답을 준비하고 있어요…" : "준비를 마쳤어요."}
        </TextShimmer>
      </div>
      <Button size="xs" variant="secondary" onClick={() => setActive(!active)}>
        {active ? "완료 보기" : "준비 시작"}
      </Button>
    </div>
  )
}
