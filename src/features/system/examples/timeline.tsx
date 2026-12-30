"use client"

import { useState } from "react"

import { Button } from "@/components/sml/button"

const events = [
  {
    day: 21,
    title: "요청 접수",
    detail: "팀 자료실의 검색과 분류를 개선해 달라는 요청을 받았어요.",
  },
  {
    day: 22,
    title: "검토 완료",
    detail:
      "문서 제목과 작성자로 검색하고 분류를 바꾼 뒤에도 선택이 유지되는지 확인했어요.",
  },
  {
    day: 24,
    title: "변경 사항 반영",
    detail: "모든 팀원이 새 검색 기능을 사용할 수 있어요.",
  },
]
export default function Example() {
  const [active, setActive] = useState(1)
  return (
    <div className="grid w-full max-w-80 gap-3">
      <strong className="text-lg">자료실 개선 기록</strong>
      <ol className="grid">
        {events.map(({ day, title, detail }, i) => (
          <li key={day} className="grid grid-cols-[4.25rem_1fr] gap-x-3">
            {i > 0 && (
              <span className="col-start-2 border-s ps-4 text-[13px] text-muted-foreground">
                {day - events[i - 1].day}일 뒤
              </span>
            )}
            <time className="pt-3 text-sm font-semibold tabular-nums">
              12월 {day}일
            </time>
            <div className="relative border-s ps-2 before:absolute before:-start-1 before:top-5 before:size-2 before:rounded-full before:bg-foreground/30 has-aria-expanded:before:bg-primary">
              <Button
                variant="ghost"
                aria-expanded={active === i}
                onClick={() => setActive(active === i ? -1 : i)}
              >
                {title}
              </Button>
              {active === i && (
                <p className="ps-4 pb-3 text-sm text-muted-foreground">
                  {detail}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
