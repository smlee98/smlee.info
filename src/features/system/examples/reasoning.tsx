"use client"

import { Reasoning } from "@/components/ui/agent-progress"

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <p className="px-2 pb-1 text-sm font-medium">
        변경 사항을 최신 순으로 정리했어요.
      </p>
      <Reasoning
        label="작업 요약"
        status="complete"
        summary="공개된 파일 3개를 비교했어요. 공통 항목을 하나로 묶고 최근에 바뀐 내용부터 정리했어요."
      />
    </div>
  )
}
