"use client"

import { Timeline } from "@/components/ui/display"

export default function Example() {
  return (
    <Timeline
      events={[
        {
          id: "a",
          time: "12월 21일",
          label: "요청 접수",
          detail: "팀 자료실 개선",
        },
        {
          id: "b",
          time: "12월 22일",
          label: "검토 완료",
          detail: "검색과 분류 점검",
        },
        {
          id: "c",
          time: "12월 23일",
          label: "변경사항 반영",
          detail: "모든 팀원에게 공개",
        },
      ]}
    />
  )
}
