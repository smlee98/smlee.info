"use client"

import { Reasoning } from "@/components/ui/agent-progress"

export default function Example() {
  return (
    <Reasoning
      label="작업 요약"
      status="complete"
      summary="공개된 파일 3개를 비교하고 공통 항목을 정리했어요. 최신 날짜를 기준으로 결과를 배열했어요."
    />
  )
}
