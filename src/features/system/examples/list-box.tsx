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
  const [query, setQuery] = useState("")
  const [value, onValueChange] = useState(["design"])
  return (
    <div className="grid w-full max-w-64 gap-2 [&_[role=listbox]]:max-h-44 pointer-coarse:[&_[role=listbox]]:max-h-42 [&_[role=option]]:min-h-11">
      <div className="flex items-baseline justify-between px-2">
        <p className="text-[15px] font-medium">관련 팀</p>
        <output className="text-xs text-muted-foreground tabular-nums">
          {value.length}개 선택
        </output>
      </div>
      <input
        type="search"
        aria-label="팀 검색"
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        className="h-11 rounded-xl bg-muted px-3 text-[15px] focus-visible:outline-2 focus-visible:outline-ring"
        placeholder="팀 검색"
      />
      <ListBox
        multiple
        label="관련 팀"
        items={items.filter((item) => item.label.includes(query.trim()))}
        highlight={query.trim()}
        value={value}
        onValueChange={onValueChange}
      />
    </div>
  )
}
