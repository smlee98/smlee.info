"use client"

import { useState } from "react"

import { ChatMessage } from "@/features/smlee/components/chat-message"

export default function Example({ sample }: { sample: string }) {
  const [ratings, set] = useState<Record<string, "up" | "down">>({}),
    [message, notify] = useState(""),
    [revision, revise] = useState("")
  const bodies = [
    "매주 월요일은 정기 휴관일이에요.",
    "토요일에는 오후 5시까지 문을 열어요.",
  ]
  return (
    <div className="smlee-stack">
      <ChatMessage
        id="q"
        role="user"
        body="도서관은 언제 문을 열어요?"
        onAction={() => {}}
      />
      {bodies.map((body, i) => (
        <ChatMessage
          key={i}
          id={String(i)}
          body={
            revision === String(i)
              ? ["월요일은 쉬어요.", "토요일은 17시에 문을 닫아요."][i]
              : body
          }
          role="assistant"
          sources={
            sample === "chat-source"
              ? [{ title: "운영 안내", excerpt: body }]
              : undefined
          }
          toolStatus={
            sample === "chat-tool"
              ? i
                ? "운영 시간 조회 실패"
                : "휴관일 조회 완료"
              : undefined
          }
          toolResult={i ? "다시 조회해 주세요." : "정기 휴관 · 월요일"}
          rating={ratings[i]}
          onAction={async (id, x) => {
            if (x === "복사") {
              try {
                await navigator.clipboard.writeText(body)
                notify("답변을 복사했어요.")
              } catch {
                notify("복사 권한을 확인해 주세요.")
              }
            } else if (x === "다시 생성") revise(id)
            else set({ ...ratings, [id]: x === "도움돼요" ? "up" : "down" })
          }}
        />
      ))}
      <output>{message}</output>
    </div>
  )
}
