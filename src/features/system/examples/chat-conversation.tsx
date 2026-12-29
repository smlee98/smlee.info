"use client"

import { useEffect, useRef, useState } from "react"

import { ChatConversation, ChatMessage } from "@/components/ui/chat-content"
import { PromptInput } from "@/components/ui/chat-input"

const reply =
  "좋아요. 먼저 결론을 한 줄로 쓰고, 다음 할 일을 담당자와 기한으로 나눠 보세요. 예를 들어 ‘금요일까지 첫 화면을 고쳐요’처럼요."
export default function Example() {
  const [input, setInput] = useState("")
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<
    { id: number; speaker: "assistant" | "user"; text: string }[]
  >([
    { id: 0, speaker: "user", text: "팀 회의록을 짧게 정리하고 싶어요." },
    {
      id: 1,
      speaker: "assistant",
      text: "결론과 다음 할 일을 나눠서 정리해 볼까요?",
    },
  ])
  const [streaming, setStreaming] = useState(false)
  const [interrupted, setInterrupted] = useState(false)
  const [pages, setPages] = useState(0)
  const timer = useRef<number>(undefined)
  const nextId = useRef(2)
  useEffect(() => () => window.clearInterval(timer.current), [])
  const send = (text: string, retry = false) => {
    if (timer.current !== undefined) return
    setInterrupted(false)
    if (!retry) setInput("")
    setDraft("")
    const id = nextId.current++
    if (!retry) setMessages((m) => [...m, { id, speaker: "user", text }])
    setStreaming(true)
    let count = 0
    timer.current = window.setInterval(() => {
      if (document.hidden) return
      count += 2
      setDraft(reply.slice(0, count))
      if (count >= reply.length) {
        window.clearInterval(timer.current)
        timer.current = undefined
        const id = nextId.current++
        setMessages((m) => [...m, { id, speaker: "assistant", text: reply }])
        setDraft("")
        setStreaming(false)
      }
    }, 45)
  }
  return (
    <div className="grid w-full max-w-xl min-w-0 gap-3">
      <ChatConversation
        viewportClassName="max-h-60"
        turnId={
          messages.at(-1)?.speaker === "user" ? messages.at(-1)?.id : undefined
        }
        onLoadEarlier={
          pages < 2
            ? () => {
                setPages((p) => p + 1)
                setMessages((m) => [
                  {
                    id: -((pages + 1) * 2),
                    speaker: "user",
                    text: "지난 대화 · 초안을 먼저 쓰고 싶어요.",
                  },
                  {
                    id: -((pages + 1) * 2 + 1),
                    speaker: "assistant",
                    text: "목표와 독자를 먼저 한 줄씩 적어 보세요.",
                  },
                  ...m,
                ])
              }
            : undefined
        }
      >
        {messages.map((m) => (
          <ChatMessage speaker={m.speaker} key={m.id}>
            {m.text}
          </ChatMessage>
        ))}
        {streaming && (
          <ChatMessage speaker="assistant" streaming>
            {draft || "응답을 준비하고 있어요…"}
          </ChatMessage>
        )}
      </ChatConversation>
      <PromptInput
        value={input}
        onValueChange={setInput}
        onSend={send}
        streaming={streaming}
        onStop={() => {
          window.clearInterval(timer.current)
          timer.current = undefined
          setInterrupted(true)
          const id = nextId.current++
          if (draft)
            setMessages((m) => [
              ...m,
              { id, speaker: "assistant", text: draft + " (중지됨)" },
            ])
          setDraft("")
          setStreaming(false)
        }}
      />
      <div className="flex min-h-7 items-center justify-between gap-2 text-xs text-muted-foreground">
        <span role="status">
          {streaming
            ? "답변을 작성하고 있어요."
            : "예시 대화 · 입력한 내용은 전송하지 않아요."}
        </span>
        {interrupted && (
          <button
            type="button"
            className="rounded-lg px-2 py-1 font-medium text-foreground hover:bg-muted"
            onClick={() => send("", true)}
          >
            다시 받기
          </button>
        )}
      </div>
    </div>
  )
}
