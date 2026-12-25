"use client"

import { useState } from "react"
import { Clock3, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollReveal, ScrollScene } from "@/components/ui/lab-motion"

const updates = [
  ["09:00", "오늘 할 일을 정리했어요."],
  ["09:40", "디자인 초안을 추가했어요."],
  ["10:25", "새 코멘트가 달렸어요."],
  ["12:15", "검토 요청을 보냈어요."],
  ["14:00", "팀에서 피드백을 남겼어요."],
  ["16:30", "수정본을 공유했어요."],
]

export default function Example() {
  const [run, reset] = useState(0)
  return (
    <div className="grid w-full max-w-80 gap-2">
      <ScrollScene key={run} title="작업 타임라인">
        {updates.map(([time, copy]) => (
          <ScrollReveal key={time}>
            <p className="flex items-center gap-2.5 rounded-xl bg-muted/70 px-2.5 py-1.5 text-xs">
              <Clock3
                aria-hidden
                className="size-3.5 shrink-0 text-[color:var(--ui-action,var(--primary))]"
              />
              <span className="grid gap-0.5">
                <time className="text-[11px] text-muted-foreground tabular-nums">
                  {time}
                </time>
                <span>{copy}</span>
              </span>
            </p>
          </ScrollReveal>
        ))}
      </ScrollScene>
      <Button
        size="sm"
        variant="ghost"
        className="justify-self-end"
        onClick={() => reset((previous) => previous + 1)}
      >
        <RotateCcw aria-hidden /> 처음부터 보기
      </Button>
    </div>
  )
}
