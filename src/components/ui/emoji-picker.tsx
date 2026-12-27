"use client"

import { useRef, useState, type KeyboardEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type EmojiItem = { value: string; label: string; category: string }
const defaultItems: EmojiItem[] = [
  { value: "😀", label: "미소 smile", category: "표정" },
  { value: "😍", label: "사랑 love", category: "표정" },
  { value: "😂", label: "웃음 laugh", category: "표정" },
  { value: "🤔", label: "생각 thinking", category: "표정" },
  { value: "👍", label: "좋아요 thumbs up", category: "반응" },
  { value: "👏", label: "박수 clap", category: "반응" },
  { value: "🙌", label: "만세 hands", category: "반응" },
  { value: "🎉", label: "축하 party", category: "반응" },
  { value: "🔥", label: "불 fire", category: "기호" },
  { value: "✨", label: "반짝임 sparkle", category: "기호" },
  { value: "⭐", label: "별 star", category: "기호" },
  { value: "❤️", label: "하트 heart", category: "기호" },
]
function moveResultFocus(event: KeyboardEvent<HTMLUListElement>) {
  if (
    ![
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
    ].includes(event.key)
  )
    return
  const list = event.currentTarget
  const cells = Array.from(list.querySelectorAll("button"))
  const active = cells.indexOf(event.target as HTMLButtonElement)
  if (active === -1) return
  const layout = getComputedStyle(list)
  const columns = layout.gridTemplateColumns.trim().split(/\s+/).length
  const row = Math.floor(active / columns)
  const rowStart = row * columns
  const rowEnd = Math.min(rowStart + columns - 1, cells.length - 1)
  const inline = layout.direction === "rtl" ? -1 : 1
  let next = active
  switch (event.key) {
    case "ArrowLeft":
      next = Math.max(rowStart, Math.min(rowEnd, active - inline))
      break
    case "ArrowRight":
      next = Math.max(rowStart, Math.min(rowEnd, active + inline))
      break
    case "ArrowUp":
      if (row > 0) next = active - columns
      break
    case "ArrowDown":
      if (rowStart + columns < cells.length)
        next = Math.min(cells.length - 1, active + columns)
      break
    case "Home":
      next = rowStart
      break
    case "End":
      next = rowEnd
      break
  }
  event.preventDefault()
  cells[next]?.focus()
}

export function EmojiPicker({
  items = defaultItems,
  value,
  defaultValue,
  onValueChange,
}: {
  items?: EmojiItem[]
  value?: string
  defaultValue?: string
  onValueChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(defaultValue)
  const [active, setActive] = useState("")
  const selected = value ?? current
  const committed = useRef(false)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const groups = [...new Set(items.map((item) => item.category))]
  const results = items.filter(
    (item) =>
      (!category || item.category === category) &&
      item.label.toLowerCase().includes(query.trim().toLowerCase())
  )
  const highlighted =
    results.find((item) => item.value === active) ??
    results.find((item) => item.value === selected) ??
    results[0]
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) {
          committed.current = false
          setQuery("")
          setCategory("")
          setActive("")
        }
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" type="button">
          이모지 선택
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="이모지 선택"
        className="w-[18.5rem] gap-2.5 p-3"
      >
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="이모지 검색"
          placeholder="이모지 검색"
        />
        <div role="group" aria-label="분류" className="flex flex-wrap gap-1">
          {["", ...groups].map((group) => (
            <Button
              key={group}
              type="button"
              className="h-8 px-2.5 pointer-coarse:min-h-9"
              variant={category === group ? "secondary" : "ghost"}
              size="xs"
              aria-pressed={group === category}
              onClick={() => setCategory(group)}
            >
              {group || "전체"}
            </Button>
          ))}
        </div>
        <ul
          aria-label="이모지 검색 결과"
          onKeyDown={moveResultFocus}
          onPointerLeave={() => setActive("")}
          className="grid max-h-48 grid-cols-6 gap-0.5 overflow-y-auto overscroll-contain py-0.5"
        >
          {results.map(({ value: emoji, label }) => (
            <li key={emoji}>
              <Button
                size="icon-sm"
                variant="ghost"
                type="button"
                className="h-11 w-full rounded-xl p-0 text-xl focus-visible:ring-inset aria-pressed:bg-(--ui-action,var(--primary))/15 aria-pressed:ring-1 aria-pressed:ring-(--ui-focus,var(--ring)) aria-pressed:ring-inset"
                aria-pressed={emoji === selected}
                onFocus={() => setActive(emoji)}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setActive(emoji)
                }}
                aria-label={label}
                onClick={() => {
                  if (committed.current) return
                  committed.current = true
                  if (value === undefined) setCurrent(emoji)
                  onValueChange(emoji)
                  setOpen(false)
                }}
              >
                {emoji}
              </Button>
            </li>
          ))}
        </ul>
        {highlighted && (
          <div
            aria-hidden
            className="flex min-h-8 items-center gap-2 border-t border-border/60 px-1 pt-2 text-xs font-medium"
          >
            <span className="text-base">{highlighted.value}</span>
            <span className="truncate">{highlighted.label}</span>
            {highlighted.value === selected && (
              <span className="ms-auto shrink-0 text-muted-foreground">
                선택됨
              </span>
            )}
          </div>
        )}
        {!results.length && (
          <p role="status" className="px-1 pb-1 text-xs text-muted-foreground">
            찾는 이모지가 없어요.
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}
