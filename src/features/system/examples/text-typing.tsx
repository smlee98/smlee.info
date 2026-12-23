"use client"

import { useState } from "react"
import { Play } from "lucide-react"

import { Button } from "@/components/ui/button"
import { TextTyping } from "@/components/ui/lab-text"

const messages = {
  "한 줄 알림": "저장했어요.",
  "두 줄 안내": "준비됐어요.\n이어서 시작해요.",
}

function TypingPreview({ text }: { text: string }) {
  const [run, replay] = useState(0)
  return (
    <div className="grid w-full max-w-60 gap-3">
      <div className="rounded-2xl border bg-background px-4 py-3.5 shadow-xs">
        <p className="text-xs font-medium text-muted-foreground">저장 알림</p>
        <p className="mt-1.5 min-h-[2lh] text-lg leading-7 font-semibold tracking-tight whitespace-pre-wrap">
          <TextTyping key={run} text={text} active={run > 0} />
        </p>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="mx-auto motion-reduce:hidden [[data-ui-motion=reduce]_&]:hidden"
        onClick={(event) => {
          if (!event.currentTarget.closest('[data-ui-motion="reduce"]'))
            replay((n) => n + 1)
        }}
      >
        <Play aria-hidden />
        {run > 0 ? "타이핑 다시 재생" : "타이핑 재생"}
      </Button>
    </div>
  )
}

export default function Example({
  message = "한 줄 알림",
}: { message?: keyof typeof messages } = {}) {
  return <TypingPreview key={message} text={messages[message]} />
}
