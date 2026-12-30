"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/sml/button"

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
  const [expanded, setExpanded] = useState(true)
  return (
    <div className="grid w-full max-w-80 gap-3">
      <Input
        className="h-11 rounded-xl bg-muted/50"
        type="search"
        aria-label="팀원 검색"
        placeholder="이름이나 직무 검색"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="grid gap-1">
        {items.map((item) => {
          const selected = item.id === value
          const shown = visible.includes(item)
          return (
            <li key={item.id} hidden={!shown && !selected}>
              <Button
                variant={selected ? "secondary" : "ghost"}
                className="w-full justify-between"
                aria-expanded={selected && expanded}
                onClick={() => {
                  setValue(item.id)
                  setExpanded(!selected || !expanded)
                }}
              >
                {item.label}
                {!shown && (
                  <span className="text-[13px] text-muted-foreground">
                    선택한 팀원
                  </span>
                )}
              </Button>
              {selected && expanded && (
                <p className="px-4 py-2 text-sm text-muted-foreground">
                  {item.detail}
                </p>
              )}
            </li>
          )
        })}
      </ul>
      {!visible.length && (
        <div className="flex items-center justify-between gap-2">
          <span role="status" className="text-sm">
            검색 결과가 없어요.
          </span>
          <Button variant="ghost" onClick={() => setQuery("")}>
            검색 지우기
          </Button>
        </div>
      )}
    </div>
  )
}
