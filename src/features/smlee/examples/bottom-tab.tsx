"use client"

import { useState } from "react"
import { CalendarDays, Library, Music2 } from "lucide-react"

import { BottomTab } from "@/features/smlee/components/bottom-tab"

export default function Example() {
  const [active, setActive] = useState("보관함")
  const options = [
    { id: "보관함", label: "보관함", icon: <Library size={21} /> },
    { id: "공연", label: "공연", icon: <CalendarDays size={21} />, count: 2 },
    { id: "재생", label: "재생", icon: <Music2 size={21} /> },
  ]
  return (
    <div className="smlee-bottom-tab-music">
      <section>
        <h3>{active}</h3>
        <p>
          {active === "보관함"
            ? "내가 저장한 노래 12곡"
            : active === "공연"
              ? "5월 3일 피아노 독주회 · 5월 8일 실내악 공연"
              : "봄비가 내리는 오후"}
        </p>
      </section>
      <BottomTab
        label="음악 메뉴"
        active={active}
        onNavigate={setActive}
        items={options}
      />
    </div>
  )
}
