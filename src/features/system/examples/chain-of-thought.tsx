"use client"

import { WorkDisclosure } from "@/components/ui/agent-progress"

const activity = [
  "요청을 받았어요.",
  "공개 문서를 찾았어요.",
  "검색 결과에 출처를 표시했어요.",
]

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <p className="px-2 pb-1 text-sm font-medium">관련 자료 3개를 찾았어요.</p>
      <WorkDisclosure label="공개 작업 단계" status="complete">
        <ol className="list-decimal space-y-1.5 ps-4 text-[13px] marker:text-muted-foreground">
          {activity.map((step) => (
            <li key={step} className="ps-1">
              {step}
            </li>
          ))}
        </ol>
      </WorkDisclosure>
    </div>
  )
}
