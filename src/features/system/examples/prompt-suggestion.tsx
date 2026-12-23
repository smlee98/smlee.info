"use client"

import { useState } from "react"

import { PromptInput, PromptSuggestion } from "@/components/ui/chat-input"

const options = [
  "제품 출시 체크리스트를 만들어 줘",
  "회의에서 결정한 내용을 정리해 줘",
  "고객 문의에 보낼 답장을 초안으로 써 줘",
  "오류 메시지를 쉬운 말로 설명해 줘",
]
export default function Example() {
  const [text, setText] = useState("")
  const [sent, setSent] = useState("")
  return (
    <div className="grid w-full max-w-xl min-w-0 gap-2">
      <p className="text-sm font-semibold">무엇부터 시작할까요?</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-1.5">
        {options.map((item) => (
          <PromptSuggestion key={item} onClick={() => setText(item)}>
            {item}
          </PromptSuggestion>
        ))}
      </div>
      <PromptInput
        value={text}
        onValueChange={setText}
        onSend={(v) => {
          setSent("작성한 메시지: " + v)
          setText("")
        }}
      />
      <p
        role="status"
        className="text-xs wrap-anywhere text-muted-foreground empty:hidden"
      >
        {sent}
      </p>
    </div>
  )
}
