"use client"

import { useState } from "react"

import { ChatMessage, ChatMessageActions } from "@/components/ui/chat-content"

const texts = [
  "먼저 요점을 한 줄로 정리해 보세요.",
  "바로 실행할 수 있는 다음 행동을 한 가지 추천해 보세요.",
]
export default function Example() {
  const [version, setVersion] = useState(0)
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null)
  const text = texts[version]
  return (
    <ChatMessage speaker="assistant">
      <p>{text}</p>
      <ChatMessageActions
        text={text}
        onRetry={() => {
          setVersion((version + 1) % texts.length)
          setFeedback(null)
        }}
        feedback={feedback}
        onFeedback={setFeedback}
      />
    </ChatMessage>
  )
}
