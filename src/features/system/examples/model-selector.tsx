"use client"

import { useState } from "react"

import { ModelSelector, PromptInput } from "@/components/ui/chat-input"

const models = [
  {
    id: "fast",
    name: "Compass Fast",
    description: "일상적인 질문을 빠르게",
    group: "Compass",
  },
  {
    id: "max",
    name: "Compass Max",
    description: "복잡한 분석에 적합",
    group: "Compass",
  },
  {
    id: "local",
    name: "Offline",
    description: "지금은 사용할 수 없어요.",
    group: "기기",
    disabled: true,
  },
]
export default function Example() {
  const [model, setModel] = useState("fast")
  const [text, setText] = useState("")
  const [sent, setSent] = useState("")
  return (
    <div className="grid w-full max-w-lg gap-1.5">
      <PromptInput
        value={text}
        onValueChange={setText}
        onSend={(value) => {
          setSent(value)
          setText("")
        }}
        leadingTools={
          <ModelSelector
            models={models}
            value={model}
            onValueChange={setModel}
          />
        }
      />
      {sent && (
        <p
          role="status"
          className="px-1 text-xs wrap-anywhere text-muted-foreground"
        >
          로컬 입력: {sent}
        </p>
      )}
    </div>
  )
}
