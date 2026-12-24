"use client"

import { ApprovalCard } from "@/components/ui/agent-progress"

export default function Example() {
  return (
    <ApprovalCard
      title="도움말에 어떤 로그인 방식을 안내할까요?"
      options={[
        {
          id: "passkey",
          label: "패스키",
          description: "기기의 잠금 해제로 로그인해요.",
        },
        {
          id: "email",
          label: "이메일 링크",
          description: "메일함으로 일회용 링크를 보내요.",
        },
        {
          id: "social",
          label: "소셜 로그인",
          description: "기존 계정을 사용해요.",
        },
      ]}
      onDecision={() =>
        new Promise<void>((resolve) => setTimeout(resolve, 350))
      }
    />
  )
}
