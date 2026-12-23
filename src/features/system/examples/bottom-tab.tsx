"use client"

import { useState } from "react"
import { Bookmark, Compass, House, UserRound } from "lucide-react"

import { BottomTab } from "@/components/ui/lab-navigation"

const destinations = [
  { value: "home", label: "홈", icon: <House size={20} /> },
  { value: "explore", label: "둘러보기", icon: <Compass size={20} /> },
  { value: "saved", label: "저장 목록", icon: <Bookmark size={20} /> },
  { value: "profile", label: "내 정보", icon: <UserRound size={20} /> },
]

export default function Example() {
  const [value, setValue] = useState("home")
  const current = destinations.find((item) => item.value === value)!
  return (
    <div className="grid w-full max-w-[260px] min-w-0 gap-4">
      <div className="grid min-h-16 place-content-center gap-1.5 text-center">
        <span className="text-xs font-medium text-muted-foreground">
          현재 위치
        </span>
        <p className="text-xl font-semibold tracking-tight">{current.label}</p>
      </div>
      <BottomTab
        items={destinations}
        value={value}
        onValueChange={setValue}
        label="작업실 내비게이션"
      />
    </div>
  )
}
