"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import type { WorkStatus } from "@/components/ui/agent-progress"
import { Button } from "@/components/ui/button"
import { ChatMessage, ChatTool } from "@/components/ui/chat-content"
import { CodeBlock } from "@/components/ui/chat-format"

export default function Example() {
  const toastOptions = useToastOptions()
  const [status, setStatus] = useState<WorkStatus>("complete")
  useEffect(() => {
    if (status !== "running") return
    const timer = window.setTimeout(() => setStatus("complete"), 1750)
    return () => window.clearTimeout(timer)
  }, [status])
  return (
    <div className="grid w-full max-w-xs gap-2">
      <ChatMessage speaker="assistant">
        <p>
          {status === "complete"
            ? "공개 일정에서 다음 릴리스를 찾았어요."
            : status === "error"
              ? "일정을 불러오지 못했어요."
              : "공개 일정을 확인하고 있어요."}
        </p>
        <ChatTool name="일정 조회" status={status}>
          <p className="mb-2 text-xs">검색 범위 · 공개 일정의 다음 배포</p>
          {status === "complete" ? (
            <CodeBlock
              onCopySuccess={() =>
                toast.success("코드를 복사했어요.", toastOptions())
              }
              language="json"
              code={'{\n  "release": "2.4",\n  "milestone": "베타"\n}'}
            />
          ) : (
            <p className="text-[13px]">
              {status === "error"
                ? "공개 일정에 연결하지 못했어요."
                : "공개 일정에서 다음 배포일을 찾고 있어요."}
            </p>
          )}
        </ChatTool>
      </ChatMessage>
      <div
        role="group"
        aria-label="도구 실행 상태 바꾸기"
        className="flex flex-wrap gap-1 border-t border-border/70 pt-2"
      >
        {(
          [
            ["running", "확인 중"],
            ["complete", "완료"],
            ["error", "실패"],
          ] as const
        ).map(([value, label]) => (
          <Button
            size="xs"
            key={value}
            variant={status === value ? "secondary" : "ghost"}
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
