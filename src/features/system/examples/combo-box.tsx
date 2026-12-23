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
    <Combobox
      label="담당 영역"
      items={items}
      value={value}
      onValueChange={onValueChange}
    />
  )
}
