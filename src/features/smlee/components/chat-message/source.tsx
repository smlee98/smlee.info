// Adapted from src/components/ui/message.tsx
"use client"

import type { ComponentProps } from "react"
import { useRef, useState } from "react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { ChatMessageProps } from "./props"

import "./style.css"

function Message({
  className,
  align = "start",
  ...props
}: ComponentProps<"div"> & { align?: "start" | "end" }) {
  return (
    <div
      data-slot="message"
      data-align={align}
      className={className}
      {...props}
    />
  )
}
function MessageContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="message-content" className={className} {...props} />
}
function MessageHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="message-header" className={className} {...props} />
}
export { Message, MessageContent, MessageHeader }

export function ChatMessage({
  id,
  role,
  body,
  sources,
  toolStatus,
  onAction,
  rating,
  toolResult,
}: ChatMessageProps) {
  const [source, set] = useState<number | null>(null),
    ref = useRef<HTMLButtonElement | null>(null)
  function close() {
    set(null)
    ref.current?.focus()
  }
  return (
    <Message
      align={role === "user" ? "end" : "start"}
      className="smlee-chat-message"
      data-role={role}
      onKeyDown={(e) => {
        if (e.key === "Escape") close()
      }}
    >
      <MessageHeader>
        <strong>{role === "user" ? "내 질문" : "답변"}</strong>
      </MessageHeader>
      <MessageContent>
        <p>
          {body}
          {sources?.map((s, i) => (
            <Action
              variant="plain"
              key={s.title}
              aria-label={s.title + " 출처"}
              aria-expanded={source === i}
              onClick={(e) => {
                ref.current = e.currentTarget
                set(source === i ? null : i)
              }}
            >
              [{i + 1}]
            </Action>
          ))}
        </p>
        {source !== null && sources?.[source] && (
          <aside>
            <strong>{sources[source].title}</strong>
            <p>{sources[source].excerpt}</p>
            <Action variant="secondary" onClick={close}>
              닫기
            </Action>
          </aside>
        )}
        {toolStatus && (
          <details>
            <summary>{toolStatus}</summary>
            {toolResult}
          </details>
        )}
      </MessageContent>
      {role === "assistant" && (
        <div className="smlee-row">
          {["복사", "다시 생성", "도움돼요", "아쉬워요"].map((x, i) => (
            <Action
              key={x}
              variant="secondary"
              aria-pressed={
                i > 1 ? rating === (i === 2 ? "up" : "down") : undefined
              }
              onClick={() => onAction(id, x)}
            >
              {x}
            </Action>
          ))}
        </div>
      )}
    </Message>
  )
}
