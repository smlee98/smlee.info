"use client"

import { useRef, useState } from "react"

import { ChatMessage } from "@/components/ui/chat-content"
import { PromptInput, PromptSuggestion } from "@/components/ui/chat-input"

const options = [
  "제품 출시 체크리스트를 만들어 줘",
  "회의에서 결정한 내용을 정리해 줘",
  "고객 문의에 보낼 답장을 초안으로 써 줘",
  "오류 메시지를 쉬운 말로 설명해 줘",
]
export default function Example() {
  const control = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState("")
  const [sent, setSent] = useState("")
  return (
    <div className="grid w-full max-w-xl min-w-0 gap-3">
      <p className="px-1 text-base font-semibold tracking-tight">
        무엇부터 시작할까요?
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-2">
        {options.map((item) => (
          <PromptSuggestion
            key={item}
            className="w-full rounded-xl px-3 py-2.5 text-pretty break-keep"
            onClick={() => {
              setText(item)
              control.current?.focus({ preventScroll: true })
            }}
          >
            {item}
          </PromptSuggestion>
        ))}
      </div>
      <PromptInput
        inputRef={control}
        value={text}
        onValueChange={setText}
        onSend={(v) => {
          setSent(v)
          setText("")
        }}
      />
      {sent && <ChatMessage speaker="user">{sent}</ChatMessage>}
    </div>
  )
}
