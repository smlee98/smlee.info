"use client"

import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { ChatAttachment } from "@/components/ui/chat-content"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"

const reports = ["지난 분기 요약.md", "신규 기능 점검표.csv"]
export default function Example() {
  const [files, setFiles] = useState(reports)
  const [status, setStatus] = useState<
    "uploading" | "failed" | "retry" | "ready"
  >("uploading")
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (status !== "retry") return
    const id = window.setTimeout(() => setStatus("ready"), 730)
    return () => window.clearTimeout(id)
  }, [status])
  return (
    <div className="grid w-full max-w-xs gap-2">
      {files.map((name) => {
        const sample = name === reports[0]
        const loading = sample && (status === "uploading" || status === "retry")
        return (
          <ChatAttachment
            key={name}
            className="w-full bg-card p-2.5 shadow-(--ui-shadow-field)"
            name={name}
            description={
              sample
                ? "1.2KB · " +
                  (loading
                    ? "업로드 75%"
                    : status === "ready"
                      ? "첨부됨"
                      : "업로드 실패")
                : "3.6KB · 첨부됨"
            }
            progress={loading ? 75 : undefined}
            error={
              sample && status === "failed"
                ? "업로드를 완료하지 못했어요."
                : undefined
            }
            onRetry={() => {
              setStatus("retry")
              input.current?.focus({ preventScroll: true })
            }}
            onRemove={() => {
              setFiles(files.filter((item) => item !== name))
              if (sample) setStatus("uploading")
              input.current?.focus({ preventScroll: true })
            }}
          >
            {sample && (
              <Collapsible>
                <CollapsibleTrigger className="my-0.5 rounded text-xs font-medium text-[var(--ui-secondary-fg,var(--foreground))] hover:underline">
                  미리보기
                </CollapsibleTrigger>
                <CollapsibleContent className="text-xs text-muted-foreground">
                  첫 주 베타 피드백을 반영했어요.
                </CollapsibleContent>
              </Collapsible>
            )}
          </ChatAttachment>
        )
      })}
      <Input
        ref={input}
        aria-label="함께 보낼 메시지"
        placeholder="메시지 입력"
      />
      <div className="flex flex-wrap justify-end gap-1">
        {files.length < reports.length && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setFiles(reports)
              input.current?.focus({ preventScroll: true })
            }}
          >
            샘플 복원
          </Button>
        )}
        {files.includes(reports[0]) &&
          (status === "ready" || status === "uploading") && (
            <Button
              size="sm"
              variant="ghost"
              className="text-xs text-muted-foreground"
              onClick={() => {
                setStatus("failed")
                input.current?.focus({ preventScroll: true })
              }}
            >
              오류 상태 보기
            </Button>
          )}
      </div>
    </div>
  )
}
