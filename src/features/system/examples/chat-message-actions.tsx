"use client"

import { useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { ChatMessage, ChatMessageActions } from "@/components/ui/chat-content"

const texts = [
  "먼저 요점을 한 줄로 정리해 보세요.",
  "바로 실행할 수 있는 다음 행동을 한 가지 추천해 보세요.",
]
export default function Example() {
  return (
    <div className="grid w-full max-w-xs gap-4 divide-y divide-border/60">
      <Reply options={texts} />
      <Reply
        options={[
          "다음 할 일에는 담당자와 기한을 함께 적어 주세요.",
          "누가 언제까지 할 일인지 한 줄에 보여 주세요.",
        ]}
      />
    </div>
  )
}
function Reply({ options }: { options: string[] }) {
  const toastOptions = useToastOptions()
  const [version, setVersion] = useState(0)
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null)
  const text = options[version]
  return (
    <ChatMessage speaker="assistant" className="pb-3 last:pb-0">
      <p>{text}</p>
      <ChatMessageActions
        text={text}
        onCopySuccess={() =>
          toast.success("응답을 복사했어요.", toastOptions())
        }
        onRetry={() => {
          setVersion((version + 1) % options.length)
          setFeedback(null)
        }}
        feedback={feedback}
        onFeedback={setFeedback}
      />
    </ChatMessage>
  )
}
