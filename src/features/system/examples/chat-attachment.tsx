"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { ChatAttachment } from "@/components/ui/chat-content"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

export default function Example() {
  const progress = 75
  const [file, setFile] = useState(true)
  const [failed, setFailed] = useState(false)
  return (
    <div className="grid w-full max-w-xs gap-1">
      {file ? (
        <ChatAttachment
          className="w-full bg-card p-3 shadow-(--ui-shadow-field)"
          name="지난 분기 요약.md"
          description={
            failed ? "텍스트 · 1.2KB" : `텍스트 · 1.2KB · 업로드 ${progress}%`
          }
          progress={progress}
          error={failed ? "업로드를 완료하지 못했어요." : undefined}
          onRemove={() => setFile(false)}
        >
          <Collapsible>
            <CollapsibleTrigger className="my-0.5 w-fit rounded text-xs font-medium text-[var(--ui-secondary-fg,var(--foreground))] hover:underline">
              미리보기
            </CollapsibleTrigger>
            <CollapsibleContent className="text-xs text-muted-foreground">
              첫 주 베타 피드백을 반영했어요.
            </CollapsibleContent>
          </Collapsible>
        </ChatAttachment>
      ) : (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setFile(true)
            setFailed(false)
          }}
        >
          샘플 복원
        </Button>
      )}
      {file && (
        <Button
          size="xs"
          variant="ghost"
          className="justify-self-end text-muted-foreground"
          onClick={() => setFailed((f) => !f)}
        >
          {failed ? "진행 상태 보기" : "오류 상태 보기"}
        </Button>
      )}
    </div>
  )
}
