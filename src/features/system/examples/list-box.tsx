"use client"

import { useState } from "react"

import { ListBox } from "@/components/ui/list-box"

const items = [
  { value: "planning", label: "기획" },
  { value: "design", label: "디자인" },
  { value: "engineering", label: "개발" },
  { value: "qa", label: "품질 검수", disabled: true },
  { value: "content", label: "콘텐츠 운영" },
  { value: "support", label: "고객 지원" },
  { value: "experience", label: "사용자 경험 조사와 접근성 검토" },
]
export default function Example() {
  const [value, onValueChange] = useState(["design"])
  return (
    <div className="grid w-full max-w-60 gap-2">
      <div className="flex items-baseline justify-between px-2">
        <p className="text-sm font-medium">관련 팀</p>
        <output className="text-xs text-muted-foreground tabular-nums">
          {value.length}개 선택
        </output>
      </div>
      <ListBox
        multiple
        label="관련 팀"
        items={items}
        value={value}
        onValueChange={onValueChange}
      />
    </div>
  )
}
