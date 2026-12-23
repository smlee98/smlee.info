"use client"

import { AgentProgress } from "@/components/ui/agent-progress"

export default function Example() {
  return (
    <AgentProgress
      defaultOpen={false}
      label="공개 작업 단계"
      status="complete"
      steps={[
        { id: "load", label: "요청을 받았어요.", status: "complete" },
        { id: "draft", label: "공개 문서를 찾았어요.", status: "complete" },
        {
          id: "draft-final",
          label: "검색 결과에 출처를 표시했어요.",
          status: "complete",
        },
      ]}
    />
  )
}
