"use client"

import { useState } from "react"

import { ListView } from "@/components/ui/display"
import { Input } from "@/components/ui/input"

const items = [
  { id: "one", label: "김하늘", detail: "프로덕트 디자인" },
  { id: "two", label: "박서준", detail: "프론트엔드 개발" },
  { id: "three", label: "이유진", detail: "콘텐츠 디자인" },
]
export default function Example() {
  const [value, setValue] = useState("one")
  const [query, setQuery] = useState("")
  const visible = items.filter((item) =>
    (item.label + item.detail)
      .replaceAll(" ", "")
      .includes(query.trim().replaceAll(" ", ""))
  )
  const selected = items.find((item) => item.id === value)
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Input
        type="search"
        aria-label="팀원 검색"
        placeholder="이름이나 직무 검색"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {visible.length ? (
        <ListView items={visible} value={value} onValueChange={setValue} />
      ) : (
        <p className="px-2 py-5 text-center text-sm" role="status">
          일치하는 팀원이 없어요.
        </p>
      )}
      <output className="px-2 text-xs text-muted-foreground">
        {selected?.label} 선택됨
      </output>
    </div>
  )
}
