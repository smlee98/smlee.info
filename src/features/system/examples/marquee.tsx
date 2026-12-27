"use client"

import { useRef, useState } from "react"
import {
  BookOpen,
  Layers,
  Pause,
  Play,
  Search,
  WandSparkles,
} from "lucide-react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { Marquee } from "@/components/ui/lab-motion"

const topics = [
  { name: "탐색", Icon: Search },
  { name: "컴포넌트", Icon: Layers },
  { name: "모션", Icon: WandSparkles },
  { name: "문서", Icon: BookOpen },
]
const trail = [topics[2], topics[3], topics[0], topics[1]]

function tags(items: typeof topics) {
  return items.map(({ name, Icon }) => (
    <span
      key={name}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-popover px-3 py-1.5 text-xs font-medium whitespace-nowrap"
    >
      <Icon
        aria-hidden
        className="size-3.5 text-[color:var(--ui-action,var(--primary))]"
      />
      {name}
    </span>
  ))
}

export default function Example({
  direction = "forward",
}: { direction?: "forward" | "reverse" | "cross" } = {}) {
  const [playing, setPlaying] = useState(false)
  const region = useRef<HTMLDivElement>(null)
  const inView = useInView(region)
  const pageInView = usePageInView()
  const moving = playing && inView && pageInView
  return (
    <div ref={region} className="grid w-full max-w-72 min-w-0 gap-3">
      <div
        className="grid min-w-0 gap-2 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]"
        data-slot="marquee-lines"
        role="group"
        aria-label="문서 주제"
      >
        <Marquee paused={!moving} reverse={direction === "reverse"}>
          {tags(topics)}
        </Marquee>
        {direction === "cross" && (
          <Marquee paused={!moving} reverse>
            {tags(trail)}
          </Marquee>
        )}
      </div>
      <Button
        variant="ghost"
        data-preview-playing={moving ? "" : undefined}
        size="sm"
        className="justify-self-center motion-reduce:hidden [[data-ui-motion=reduce]_&]:hidden"
        onClick={() => setPlaying((previous) => !previous)}
      >
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        {playing ? "일시 정지" : "흐름 재생"}
      </Button>
    </div>
  )
}
