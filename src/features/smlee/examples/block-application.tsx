"use client"

import { ApplicationFlow } from "@/features/smlee/blocks/block-application"

export default function Example() {
  const steps = [
    { id: "person", title: "수강생 정보", fields: ["이름", "연락처"] },
    { id: "class", title: "희망 수업", fields: ["수업 이름", "신청 이유"] },
  ]
  return (
    <ApplicationFlow
      steps={steps}
      onValidate={async (id, values) => {
        const problems: Record<string, string> = {}
        for (const key of steps.find((s) => s.id === id)?.fields ?? [])
          if (!values[key]?.trim()) problems[key] = "내용을 입력해 주세요."
        return problems
      }}
      onSubmit={async () => {}}
    />
  )
}
