"use client"

import { useEffect, useRef, useState } from "react"

import { ApprovalCard } from "@/components/ui/agent-progress"
import { Button } from "@/components/ui/button"

const options = [
  { id: "summary", label: "요약만", description: "출시 일정과 담당자" },
  {
    id: "attachment",
    label: "요약과 첨부 파일",
    description: "회의록.pdf 포함",
  },
]

export default function Example() {
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<"idle" | "pending" | "error" | "done">(
    "idle"
  )
  const [fail, setFail] = useState(false)

  const delivery = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(delivery.current), [])

  async function decide(choice: string | null) {
    if (choice === null) {
      setStatus("done")
      return
    }
    setStatus("pending")
    await new Promise<void>((resolve) => {
      delivery.current = window.setTimeout(resolve, 680)
    })
    if (fail) {
      setFail(false)
      setStatus("error")
      throw new Error("Failed simulated delivery")
    }
    setStatus("done")
  }

  return (
    <div className="grid w-full max-w-sm gap-2">
      <div className="flex flex-wrap items-center justify-between gap-1 px-1 text-xs text-muted-foreground">
        <span>AI 작업 · 발송 시뮬레이션</span>
        {status === "done" ? (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setAttempt((n) => n + 1)
              setStatus("idle")
              setFail(false)
            }}
          >
            다시 시작
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="xs"
            aria-pressed={fail}
            disabled={status !== "idle"}
            onClick={() => setFail(!fail)}
          >
            {fail ? "오류 재현 취소" : "오류 재현"}
          </Button>
        )}
      </div>
      <ApprovalCard
        key={attempt}
        title="기획팀 4명에게 회의 내용을 보낼까요?"
        options={options}
        pendingMessage="승인 후 모의 발송을 처리 중이에요."
        approvedMessage="승인됨 · 기획팀 4명에게 모의 발송을 마쳤어요."
        onDecision={decide}
      />
    </div>
  )
}
