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
    <div className="grid w-full max-w-xl min-w-0 gap-3">
      <p className="px-1 text-base font-semibold tracking-tight">
        무엇부터 시작할까요?
      </p>
      <div className="flex flex-wrap gap-1.5">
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
