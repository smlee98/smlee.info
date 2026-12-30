"use client"

import { useState } from "react"

import { Autocomplete, Combobox } from "@/components/ui/autocomplete"

const items = [
  { value: "planning", label: "기획" },
  { value: "design", label: "디자인" },
  { value: "engineering", label: "개발" },
  { value: "qa", label: "품질 검수", disabled: true },
]
export function ComboboxExample() {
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
      <output className="text-[13px]/5 wrap-anywhere break-keep text-muted-foreground">
        {!value.length
          ? "새 영역은 입력 후 Enter를 눌러요."
          : suggestion
            ? "목록에서 선택했어요."
            : "직접 입력한 영역이에요."}
      </output>
    </div>
  )
}

export function AutocompleteExample() {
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
      <p className="text-[13px] text-muted-foreground">
        목록에서 여러 영역을 골라요.
      </p>
    </div>
  )
}
