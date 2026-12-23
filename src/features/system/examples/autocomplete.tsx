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
    <Autocomplete
      label="담당 영역"
      multiple
      items={items}
      value={value}
      onValueChange={onValueChange}
    />
  )
}
