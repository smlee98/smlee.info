"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"

const initial = [
  { value: "design", label: "디자인" },
  { value: "docs", label: "문서" },
  { value: "web", label: "웹" },
]
export default function Example() {
  const list = useRef<HTMLUListElement>(null)
  const pending = useRef<number | null>(null)
  const restore = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [items, setItems] = useState(initial)
  const removed = initial.filter((tag) => !items.includes(tag))
  const intact = removed.length === 0
  useLayoutEffect(() => {
    if (pending.current === null) return
    const index = pending.current
    pending.current = null
    const next =
      list.current?.querySelectorAll<HTMLButtonElement>("[data-remove]")[
        Math.min(index, items.length - 1)
      ] ?? restore.current
    next?.focus({ preventScroll: true })
  }, [items])
  return (
    <div className="grid w-full max-w-64 gap-2">
      <p className="text-[15px] font-medium">프로젝트 태그</p>
      <ul ref={list} aria-label="태그" className="flex flex-wrap gap-1.5">
        {items.map((item, index) => (
          <li
            key={item.value}
            className="inline-flex rounded-xl bg-muted text-[15px] has-[[aria-pressed=true]]:bg-(--ui-action,var(--primary))/15"
          >
            <button
              type="button"
              className="min-h-11 rounded-xl ps-3 pe-1 font-medium focus-visible:outline-2 focus-visible:outline-ring aria-pressed:text-(--ui-secondary-fg,var(--primary))"
              aria-pressed={selected.includes(item.value)}
              onClick={() =>
                setSelected((prev) =>
                  prev.includes(item.value)
                    ? prev.filter((x) => x !== item.value)
                    : [...prev, item.value]
                )
              }
            >
              {item.label}
            </button>
            <button
              type="button"
              data-remove=""
              className="grid size-11 place-items-center rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={item.label + " 제거"}
              onClick={() => {
                pending.current = index
                setSelected((prev) => prev.filter((x) => x !== item.value))
                setItems((prev) => prev.filter((x) => x !== item))
              }}
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
        {!items.length && (
          <li className="text-[14px] text-muted-foreground">
            남은 태그가 없어요.
          </li>
        )}
      </ul>
      <div className="flex min-h-9 items-center justify-between gap-1">
        <output className="min-w-0 text-xs break-keep text-muted-foreground">
          {!intact && removed.map((tag) => tag.label).join(", ") + " 삭제됨"}
        </output>
        <Button
          ref={restore}
          variant="ghost"
          size="default"
          className="shrink-0"
          aria-disabled={intact}
          onClick={() => {
            if (!intact) setItems(initial)
          }}
        >
          복원
        </Button>
      </div>
    </div>
  )
}
