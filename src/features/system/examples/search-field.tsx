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
  const items = [
    "Button",
    "Toggle",
    "Checkbox",
    "RadioGroup",
    "Switch",
    "Slider",
    "Rating",
    "Input",
    "DatePicker",
    "Calendar",
    "BottomTab",
    "Segment",
    "Tabs",
    "Command",
  ]
  const term = query.trim().normalize().toLowerCase()
  const filtered = items.filter((item) => item.toLowerCase().includes(term))
  return (
    <div className="grid w-full max-w-64 gap-2">
      <InputGroup className="h-12 max-w-64">
        <InputGroupInput
          ref={input}
          type="search"
          aria-label="작업 검색"
          placeholder="예제 이름 검색"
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
              className="size-11 rounded-full focus-visible:outline-offset-0 focus-visible:ring-inset"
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
          ? (query.trim() ? "검색 결과 " : "전체 예제 ") +
            filtered.length +
            "개"
          : "검색 결과가 없어요."}
      </p>
      <ul
        aria-label="검색 결과"
        className="grid h-28 content-start overflow-y-auto overscroll-contain text-[15px]"
      >
        {filtered.map((item) => {
          const i = item.toLowerCase().indexOf(term)
          return (
            <li key={item} className="flex items-center gap-2 px-2 py-1.5">
              <span
                aria-hidden
                className="grid size-7 place-items-center rounded-lg bg-muted text-[13px]"
              >
                {item[0]}
              </span>
              <span>
                {item.slice(0, i)}
                <mark className="rounded bg-(--ui-action,var(--primary))/15 text-foreground">
                  {item.slice(i, i + term.length)}
                </mark>
                {item.slice(i + term.length)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
