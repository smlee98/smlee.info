"use client"

import { useRef, useState } from "react"

import { PromptInput } from "@/components/ui/chat-input"
import { SpeechInput, type SpeechAdapter } from "@/components/ui/voice-input"

const adapter: SpeechAdapter = {
  start() {
    let cancel: (() => void) | undefined
    return {
      finish: () =>
        new Promise<string>((resolve) => {
          const timer = window.setTimeout(
            () => resolve("오늘 논의한 내용을 정리해 줘."),
            340
          )
          cancel = () => {
            window.clearTimeout(timer)
            resolve("")
          }
        }),
      cancel: () => cancel?.(),
    }
  },
}
export default function Example() {
  const [text, setText] = useState("")
  const draft = useRef<HTMLTextAreaElement>(null)
  const [recording, setRecording] = useState(false)
  const [sent, setSent] = useState("")
  return (
    <div className="grid w-full max-w-lg gap-2">
      <PromptInput
        inputRef={draft}
        sendDisabled={recording}
        value={text}
        onValueChange={setText}
        onSend={(v) => {
          setSent(v)
          setText("")
        }}
        tools={
          <SpeechInput
            adapter={adapter}
            onActivityChange={setRecording}
            onTranscript={(v) => {
              setText((x) => [x, v].filter(Boolean).join(" "))
              draft.current?.focus({ preventScroll: true })
            }}
          />
        }
      />
      <p role="status" className="text-xs wrap-anywhere text-muted-foreground">
        {sent
          ? "로컬 입력: " + sent
          : "샘플 문장으로 동작해요. 실제 녹음은 하지 않아요."}
      </p>
    </div>
  )
}
