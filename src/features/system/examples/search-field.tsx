"use client"

import { useRef, useState } from "react"
import { Search, X } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

export default function Example() {
  const [search, setSearch] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const items = ["제품 회의", "디자인 검토", "팀 일정"]
  const filtered = items.filter((item) => item.includes(search.trim()))
  return (
    <div className="grid w-full max-w-64 gap-2">
      <InputGroup className="max-w-64">
        <InputGroupInput
          ref={input}
          type="search"
          aria-label="작업 검색"
          placeholder="이름을 검색해 보세요"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="[&::-webkit-search-cancel-button]:hidden"
        />
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          {search && (
            <InputGroupButton
              type="button"
              onClick={() => {
                setSearch("")
                input.current?.focus()
              }}
              aria-label="검색어 지우기"
            >
              <X />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>
      <ul
        aria-label="검색 결과"
        className="grid gap-0.5 text-xs text-muted-foreground"
      >
        {filtered.length ? (
          filtered.map((item) => (
            <li key={item} className="px-2 py-1">
              {item}
            </li>
          ))
        ) : (
          <li className="px-2 py-1">검색 결과가 없어요.</li>
        )}
      </ul>
    </div>
  )
}
