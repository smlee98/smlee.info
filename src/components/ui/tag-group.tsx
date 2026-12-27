"use client"

import { useLayoutEffect, useRef } from "react"
import { X } from "lucide-react"

export function TagGroup({
  items,
  onRemove,
  label = "태그",
}: {
  items: readonly { value: string; label: string }[]
  onRemove: (value: string) => void
  label?: string
}) {
  const ref = useRef<HTMLUListElement>(null)
  const removed = useRef<{ index: number; value: string } | null>(null)
  useLayoutEffect(() => {
    const list = ref.current
    const pending = removed.current
    if (!list || !pending || items.some((item) => item.value === pending.value))
      return
    removed.current = null
    if (
      document.activeElement !== document.body &&
      !list.contains(document.activeElement)
    )
      return
    const buttons = list.querySelectorAll("button")
    const next =
      buttons[Math.min(pending.index, buttons.length - 1)] ??
      list.querySelector<HTMLElement>("[tabindex]")
    next?.focus({ preventScroll: true })
  }, [items])
  return (
    <ul ref={ref} aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((item, index) => (
        <li
          key={item.value}
          className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-full bg-muted py-0.5 ps-2.5 pe-0.5 text-xs font-medium"
        >
          <span className="min-w-0 truncate">{item.label}</span>
          <button
            type="button"
            aria-label={item.label + " 제거"}
            className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-[var(--ui-focus,var(--ring))] pointer-coarse:size-9"
            onClick={() => {
              removed.current = { index, value: item.value }
              onRemove(item.value)
            }}
          >
            <X className="size-3.5" />
          </button>
        </li>
      ))}
      {items.length === 0 && (
        <li
          tabIndex={-1}
          className="grid min-h-9 items-center rounded-lg px-2 text-xs text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          남은 태그가 없어요.
        </li>
      )}
    </ul>
  )
}
