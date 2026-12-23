"use client"

import { useState } from "react"

import { ListView } from "@/components/ui/display"

const items = [
  { id: "one", label: "김하늘", detail: "프로덕트 디자인" },
  { id: "two", label: "박서준", detail: "프론트엔드 개발" },
  { id: "three", label: "이유진", detail: "콘텐츠 디자인" },
]
export default function Example() {
  const [value, setValue] = useState("one")
  const selected = items.find((item) => item.id === value)
  return (
    <div className="grid w-full max-w-64 gap-2">
      <ListView items={items} value={value} onValueChange={setValue} />
      <output className="px-2 text-xs text-muted-foreground">
        {selected?.label} 선택됨
      </output>
    </div>
  )
}
