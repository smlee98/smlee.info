"use client"

import { useState } from "react"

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
export function EmojiPicker({
  items = defaultItems,
  onValueChange,
}: {
  items?: EmojiItem[]
  onValueChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const groups = [...new Set(items.map((item) => item.category))]
  const results = items.filter(
    (item) =>
      (!category || item.category === category) &&
      item.label.toLowerCase().includes(query.trim().toLowerCase())
  )
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">이모지 선택</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="이모지 선택">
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
              variant={category === group ? "secondary" : "ghost"}
              size="xs"
              aria-pressed={group === category}
              onClick={() => setCategory(group)}
            >
              {group || "전체"}
            </Button>
          ))}
        </div>
        <ul className="grid max-h-48 grid-cols-4 gap-1 overflow-auto">
          {results.map(({ value, label }) => (
            <li key={value}>
              <Button
                size="icon-sm"
                variant="ghost"
                aria-label={label}
                onClick={() => {
                  onValueChange(value)
                  setOpen(false)
                }}
              >
                {value}
              </Button>
            </li>
          ))}
        </ul>
        {!results.length && (
          <p role="status" className="text-muted-foreground">
            찾는 이모지가 없어요.
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}
