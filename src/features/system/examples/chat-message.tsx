"use client"

import { ChatMessage } from "@/components/ui/chat-content"

export default function Example() {
  return (
    <div className="grid w-full max-w-lg gap-5">
      <ChatMessage speaker="user">포트폴리오 첫 문장, 어떻게 쓸까?</ChatMessage>
      <ChatMessage speaker="assistant">
        <p>
          기술 이름보다{" "}
          <strong className="font-semibold">사용자에게 달라진 점</strong>으로
          시작해 보세요.
        </p>
        <p className="border-s-2 border-foreground/15 ps-3 text-foreground/75">
          “매번 다시 입력하던 배송지를 한 번에 불러올 수 있게 했어요.”
        </p>
      </ChatMessage>
    </div>
  )
}
