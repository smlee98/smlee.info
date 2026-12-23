"use client"

import { useId, useState } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

export type ListBoxItem = { value: string; label: string; disabled?: boolean }
type Options = {
  items: readonly ListBoxItem[]
  value: readonly string[]
  onValueChange: (value: string[]) => void
  multiple?: boolean
}
export function filterItems(items: readonly ListBoxItem[], query: string) {
  const normalized = query.normalize("NFC").trim().toLocaleLowerCase()
  return items.filter((item) =>
    item.label.normalize("NFC").toLocaleLowerCase().includes(normalized)
  )
}
export function ListBox({
  listId: itemId,
  items,
  value,
  onValueChange,
  multiple,
  active,
  onActivate,
  focusable = true,
  label,
  emptyMessage = "검색 결과가 없어요.",
}: Options & {
  listId?: string
  active?: string
  onActivate?: (item: string) => void
  focusable?: boolean
  label: string
  emptyMessage?: string
}) {
  const generated = useId()
  const id = itemId ?? generated
  const [focused, setFocused] = useState("")
  const selected = active ?? focused
  function choose(item: ListBoxItem) {
    if (item.disabled) return
    onValueChange(
      multiple
        ? value.includes(item.value)
          ? value.filter((v) => v !== item.value)
          : [...value, item.value]
        : [item.value]
    )
  }
  const enabled = items.filter((item) => !item.disabled)
  return (
    <div
      id={id}
      role="listbox"
      aria-label={label}
      aria-multiselectable={multiple || undefined}
      aria-activedescendant={
        focusable && selected ? id + "-" + selected : undefined
      }
      tabIndex={focusable ? 0 : undefined}
      className="grid max-h-48 min-w-40 gap-0.5 overflow-auto rounded-xl p-1 outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))]"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || e.keyCode === 229) return
        const index = enabled.findIndex((x) => x.value === selected)
        if (
          e.key === "ArrowDown" ||
          e.key === "ArrowUp" ||
          e.key === "Home" ||
          e.key === "End"
        ) {
          if (!enabled.length) return
          e.preventDefault()
          const next =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? enabled.length - 1
                : e.key === "ArrowDown"
                  ? (index + 1) % enabled.length
                  : (index < 1 ? enabled.length : index) - 1
          setFocused(enabled[next].value)
          onActivate?.(enabled[next].value)
          document
            .getElementById(id + "-" + enabled[next].value)
            ?.scrollIntoView({ block: "nearest" })
        } else if (e.key === " " || e.key === "Enter") {
          e.preventDefault()
          if (enabled[index]) choose(enabled[index])
        } else if (
          e.key.length === 1 &&
          !e.altKey &&
          !e.ctrlKey &&
          !e.metaKey
        ) {
          const next = enabled.find((x) =>
            x.label.toLocaleLowerCase().startsWith(e.key.toLocaleLowerCase())
          )
          if (next) {
            setFocused(next.value)
            onActivate?.(next.value)
          }
        }
      }}
    >
      {items.length ? (
        items.map((item) => (
          <div
            key={item.value}
            id={id + "-" + item.value}
            role="option"
            aria-selected={value.includes(item.value)}
            aria-disabled={item.disabled || undefined}
            onMouseDown={(e) => {
              if (!focusable) e.preventDefault()
            }}
            onPointerMove={() => {
              if (!item.disabled) {
                setFocused(item.value)
                onActivate?.(item.value)
              }
            }}
            onClick={() => choose(item)}
            className={cn(
              "flex min-h-9 items-center justify-between rounded-lg px-2.5 text-sm",
              item.disabled ? "opacity-45" : "cursor-pointer",
              selected === item.value && "bg-accent text-accent-foreground",
              value.includes(item.value) && "font-semibold"
            )}
          >
            {item.label}
            {value.includes(item.value) && (
              <Check className="size-4" aria-hidden />
            )}
          </div>
        ))
      ) : (
        <span className="p-2 text-sm text-muted-foreground" role="status">
          {emptyMessage}
        </span>
      )}
    </div>
  )
}
