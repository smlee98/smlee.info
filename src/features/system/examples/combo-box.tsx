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
  const suggestion = items.find((item) => item.value === value[0])
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Combobox
        label="담당 영역"
        allowsCustomValue
        items={items}
        value={value}
        onValueChange={onValueChange}
      />
      <output className="text-xs/5 wrap-anywhere break-keep text-muted-foreground">
        {!value.length
          ? "목록에서 고르거나 새 영역을 입력하고 Enter를 눌러요."
          : suggestion
            ? "목록에서 선택 · " + suggestion.label
            : "직접 입력 · " + value[0]}
      </output>
    </div>
  )
}
