"use client"

import { ChatMessage } from "@/components/ui/chat-content"

export default function Example() {
  return (
    <div className="grid w-full max-w-lg gap-5">
      <ChatMessage speaker="user">
        프로젝트를 어떻게 설명하면 좋아요?
      </ChatMessage>
      <ChatMessage speaker="assistant">
        무엇을 바꿨는지 먼저 보여 주세요. 그리고 그 선택이 사용자에게 어떤
        차이를 만들었는지 설명하면 좋아요.
      </ChatMessage>
    </div>
  )
}
