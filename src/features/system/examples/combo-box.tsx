"use client"

import { useState } from "react"

import { Combobox } from "@/components/ui/autocomplete"

const items = [
  { value: "planning", label: "기획" },
  { value: "design", label: "디자인" },
  { value: "engineering", label: "개발" },
  { value: "qa", label: "품질 검수", disabled: true },
]
export default function Example() {
  const [value, onValueChange] = useState<string[]>([])
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Combobox
        label="담당 영역"
        items={items}
        value={value}
        onValueChange={onValueChange}
      />
      <p className="text-xs text-muted-foreground">
        담당할 영역을 입력하고 목록에서 하나를 골라요.
      </p>
    </div>
  )
}
