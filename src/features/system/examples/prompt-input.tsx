"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { ChatAttachment } from "@/components/ui/chat-content"
import { PromptInput } from "@/components/ui/chat-input"

export default function Example() {
  const [text, setText] = useState("")
  const toastOptions = useToastOptions()
  const [file, setFile] = useState<File | null>(null)
  const [phase, setPhase] = useState<"idle" | "pending" | "stopped">("idle")
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  const submitted = useRef<{ text: string; file: File | null }>(null)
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
      <p className="px-1 text-sm leading-5 font-medium break-keep">
        회의록을 첨부해 할 일을 물어보세요.
      </p>
      <PromptInput
        value={text}
        onValueChange={(value) => {
          if (phase === "stopped") setPhase("idle")
          setText(value)
        }}
        onAttach={() => input.current?.click()}
        streaming={phase === "pending"}
        onStop={() => {
          window.clearTimeout(timer.current)
          const last = submitted.current
          if (last && !text && !file) {
            setText(last.text)
            setFile(last.file)
          }
          submitted.current = null
          setPhase("stopped")
        }}
        onSend={() => {
          submitted.current = { text, file }
          setPhase("pending")
          setText("")
          setFile(null)
          timer.current = window.setTimeout(() => {
            submitted.current = null
            setPhase("idle")
            toast.success("예시 메시지를 받았어요.", toastOptions())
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
        {phase === "pending"
          ? "응답을 준비해요."
          : phase === "stopped"
            ? "응답 생성을 중지했어요."
            : "예시 입력 · 파일은 기기 밖으로 보내지 않아요."}
      </p>
    </div>
  )
}
