"use client"

import { useState } from "react"

import { Autocomplete } from "@/components/ui/autocomplete"

const items = [
  { value: "planning", label: "기획" },
  { value: "design", label: "디자인" },
  { value: "engineering", label: "개발" },
  { value: "qa", label: "품질 검수", disabled: true },
]
export default function Example() {
  const [value, onValueChange] = useState(["design"])
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Autocomplete
        label="담당 영역"
        multiple
        items={items}
        value={value}
        onValueChange={onValueChange}
      />
      <p className="text-xs text-muted-foreground">
        검색해서 여러 영역을 선택할 수 있어요.
      </p>
    </div>
  )
}
