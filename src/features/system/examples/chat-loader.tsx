"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { ChatMessage } from "@/components/ui/chat-content"
import { Loader } from "@/components/ui/chat-format"

export default function Example() {
  const [state, setState] = useState<"idle" | "waiting" | "ready">("idle")
  useEffect(() => {
    if (state !== "waiting") return
    const id = window.setTimeout(() => setState("ready"), 1750)
    return () => window.clearTimeout(id)
  }, [state])
  return (
    <div className="grid w-full max-w-68 gap-3">
      <div className="grid min-h-14 items-center" role="status">
        <ChatMessage speaker="assistant">
          {state === "waiting" ? (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader variant="dots" decorative />
              답변을 기다리고 있어요.
            </span>
          ) : state === "ready" ? (
            "필요한 내용부터 정리했어요."
          ) : (
            "질문을 받으면 답변을 준비해요."
          )}
        </ChatMessage>
      </div>
      <Button
        size="xs"
        variant="secondary"
        className="justify-self-start"
        onClick={() => setState(state === "waiting" ? "idle" : "waiting")}
      >
        {state === "waiting" ? "응답 중지" : "응답 시연"}
      </Button>
    </div>
  )
}
