"use client"

import { ChatSource } from "@/components/ui/chat-content"

export default function Example() {
  return (
    <div className="flex flex-wrap gap-1.5">
      <ChatSource href="https://react.dev/reference/react" name="React API">
        React 공식 문서
      </ChatSource>
      <ChatSource
        href="https://www.radix-ui.com/primitives/docs/overview/introduction"
        name="Radix Primitives"
      >
        접근 가능한 UI 프리미티브
      </ChatSource>
    </div>
  )
}
