"use client"

import { useRef, useState } from "react"

import { ChatAttachment, ChatMessage } from "@/components/ui/chat-content"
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
  const [file, setFile] = useState<File>()
  const picker = useRef<HTMLInputElement>(null)
  return (
    <div className="grid w-full max-w-lg gap-1.5">
      <input
        ref={picker}
        type="file"
        hidden
        onChange={(event) => {
          setFile(event.target.files?.[0])
          event.target.value = ""
        }}
      />
      <PromptInput
        onAttach={() => picker.current?.click()}
        value={text}
        onValueChange={setText}
        onSend={(value) => {
          setSent(value)
          setFile(undefined)
          setText("")
        }}
        leadingTools={
          <ModelSelector
            models={models}
            value={model}
            onValueChange={setModel}
          />
        }
      >
        {file && (
          <ChatAttachment
            name={file.name}
            description="로컬 첨부"
            onRemove={() => setFile(undefined)}
          />
        )}
      </PromptInput>
      {sent && <ChatMessage speaker="user">{sent}</ChatMessage>}
    </div>
  )
}
