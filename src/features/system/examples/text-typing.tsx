"use client"

import { useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { TextTyping } from "@/components/ui/lab-text"

const messages = {
  "한 줄 알림": "저장했어요.",
  "두 줄 안내": "준비됐어요.\n이어서 시작해요.",
}

function TypingPreview({ text }: { text: string }) {
  const [run, replay] = useState(0)
  const [phase, setPhase] = useState<"idle" | "typing" | "paused" | "done">(
    "idle"
  )
  const region = useRef<HTMLDivElement>(null)
  const visible = useInView(region)
  const foreground = usePageInView()
  const running = phase === "typing"
  const paused = phase === "paused"
  const action = running
    ? "타이핑 일시 정지"
    : paused
      ? "타이핑 이어서 재생"
      : phase === "done"
        ? "타이핑 다시 재생"
        : "타이핑 재생"
  return (
    <div ref={region} className="grid w-full max-w-60 gap-3">
      <div className="rounded-2xl border bg-background px-4 py-3.5 shadow-xs">
        <p className="text-xs font-medium text-muted-foreground">
          {text.includes("\n") ? "시작 안내" : "저장 알림"}
        </p>
        <p className="mt-1.5 min-h-[2lh] text-lg leading-7 font-semibold tracking-tight whitespace-pre-wrap">
          <TextTyping
            key={run}
            text={text}
            active={run > 0}
            paused={paused || !visible || !foreground}
            onComplete={() => setPhase("done")}
          />
        </p>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        data-preview-playing={running ? "" : undefined}
        className="mx-auto motion-reduce:hidden [[data-ui-motion=reduce]_&]:hidden"
        onClick={(event) => {
          if (event.currentTarget.closest('[data-ui-motion="reduce"]')) return
          if (!running && !paused) replay((n) => n + 1)
          setPhase(running ? "paused" : "typing")
        }}
      >
        {running ? <Pause aria-hidden /> : <Play aria-hidden />}
        {action}
      </Button>
    </div>
  )
}

export default function Example({
  message = "한 줄 알림",
}: { message?: keyof typeof messages } = {}) {
  return <TypingPreview key={message} text={messages[message]} />
}
