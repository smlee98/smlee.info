"use client"

import { useState } from "react"

import { ListBox } from "@/components/ui/list-box"

const items = [
  { value: "planning", label: "기획" },
  { value: "design", label: "디자인" },
  { value: "engineering", label: "개발" },
  { value: "qa", label: "품질 검수", disabled: true },
]
export default function Example() {
  const [value, onValueChange] = useState(["design"])
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">관련 팀</p>
      <ListBox
        multiple
        label="담당 영역"
        items={items}
        value={value}
        onValueChange={onValueChange}
      />
    </div>
  )
}
