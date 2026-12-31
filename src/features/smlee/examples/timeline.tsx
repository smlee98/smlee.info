"use client"

import { useState } from "react"

import { Timeline } from "@/features/smlee/components/timeline"

export default function Example() {
  const [open, set] = useState<string[]>([])
  return (
    <Timeline
      events={["접수", "수리 검토", "부품 교체", "인도 예정"].map(
        (title, i) => ({
          title,
          id: title,
          date: "5월 " + (i + 3) + "일",
          detail: [
            "생활 자전거의 뒷바퀴가 흔들려요.",
            "축을 확인한 결과 베어링 교체가 필요해요.",
            "새 베어링 두 개를 장착했어요.",
            "오후 4시부터 찾아가세요.",
          ][i],
        })
      )}
      expanded={open}
      onToggle={(id) =>
        set(open.includes(id) ? open.filter((x) => x !== id) : [...open, id])
      }
    />
  )
}
