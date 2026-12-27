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
  const [query, setQuery] = useState("")
  const composing = useRef(false)
  const input = useRef<HTMLInputElement>(null)
  const items = ["제품 회의", "디자인 검토", "팀 일정"]
  const filtered = items.filter((item) =>
    item.includes(query.trim().normalize())
  )
  return (
    <div className="grid w-full max-w-64 gap-2">
      <InputGroup className="max-w-64">
        <InputGroupInput
          ref={input}
          type="search"
          aria-label="작업 검색"
          placeholder="작업 이름 검색"
          value={search}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={(event) => {
            composing.current = false
            setQuery(event.currentTarget.value)
          }}
          onChange={(event) => {
            setSearch(event.currentTarget.value)
            if (!composing.current) setQuery(event.currentTarget.value)
          }}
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
                setQuery("")
                composing.current = false
                input.current?.focus()
              }}
              aria-label="검색어 지우기"
            >
              <X />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>
      <p
        role="status"
        className="px-2 text-xs font-medium text-muted-foreground tabular-nums"
      >
        {filtered.length
          ? (query.trim() ? "검색 결과 " : "전체 작업 ") +
            filtered.length +
            "개"
          : "검색 결과가 없어요."}
      </p>
      <ul
        aria-label="검색 결과"
        className="grid min-h-24 content-start text-[13px]"
      >
        {filtered.map((item) => (
          <li key={item} className="px-2 py-1.5">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
