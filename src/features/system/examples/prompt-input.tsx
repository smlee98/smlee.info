"use client"

import { useEffect, useRef, useState } from "react"

import { ChatAttachment } from "@/components/ui/chat-content"
import { PromptInput } from "@/components/ui/chat-input"

export default function Example() {
  const [text, setText] = useState("")
  const [sent, setSent] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [streaming, setStreaming] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <div className="grid w-full max-w-lg min-w-0 gap-2">
      <input
        type="file"
        ref={input}
        hidden
        onChange={(e) => {
          setFile(e.target.files?.[0] ?? null)
          e.target.value = ""
        }}
      />
      <PromptInput
        value={text}
        onValueChange={setText}
        onAttach={() => input.current?.click()}
        streaming={streaming}
        onStop={() => {
          window.clearTimeout(timer.current)
          setStreaming(false)
          setSent("응답 생성을 중지했어요.")
        }}
        onSend={(value) => {
          setSent("응답을 준비해요.")
          setText("")
          setFile(null)
          setStreaming(true)
          timer.current = window.setTimeout(() => {
            setSent("로컬 예제에서만 메시지를 받았어요: " + value)
            setStreaming(false)
          }, 800)
        }}
      >
        {file && (
          <ChatAttachment
            name={file.name}
            description="로컬 첨부 · 전송하지 않아요."
            onRemove={() => setFile(null)}
          />
        )}
      </PromptInput>
      <p
        role="status"
        className="min-h-4 px-1 text-xs wrap-anywhere text-muted-foreground"
      >
        {sent}
      </p>
    </div>
  )
}
