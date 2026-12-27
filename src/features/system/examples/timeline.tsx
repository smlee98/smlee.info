"use client"

import { Timeline } from "@/components/ui/display"

export default function Example() {
  return (
    <div className="w-full max-w-72">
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
            detail: (
              <details>
                <summary className="cursor-pointer rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
                  검색과 분류 점검
                </summary>
                <p className="pt-1">
                  문서 제목과 작성자로 검색하고, 분류를 바꾼 뒤에도 선택이
                  유지되는지 확인했어요.
                </p>
              </details>
            ),
          },
          {
            id: "c",
            time: "12월 23일",
            label: "변경사항 반영",
            detail: "모든 팀원에게 공개",
          },
        ]}
      />
    </div>
  )
}
