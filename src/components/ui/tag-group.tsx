"use client"

import { useRef } from "react"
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
  return (
    <ul ref={ref} aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((item, index) => (
        <li
          key={item.value}
          className="inline-flex items-center gap-1 rounded-full bg-muted py-0.5 ps-2.5 pe-0.5 text-xs font-medium"
        >
          {item.label}
          <button
            type="button"
            aria-label={item.label + " 제거"}
            className="grid size-6 place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-[var(--ui-focus,var(--ring))]"
            onClick={() => {
              onRemove(item.value)
              requestAnimationFrame(() => {
                const actions = ref.current?.querySelectorAll("button")
                ;(
                  actions?.[index] ??
                  actions?.[index - 1] ??
                  ref.current?.querySelector<HTMLElement>("[tabindex]")
                )?.focus()
              })
            }}
          >
            <X className="size-3.5" />
          </button>
        </li>
      ))}
      {items.length === 0 && (
        <li tabIndex={-1} className="text-xs text-muted-foreground">
          남은 태그가 없어요.
        </li>
      )}
    </ul>
  )
}
