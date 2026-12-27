"use client"

import { useId, useState } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

export type ListBoxItem = {
  value: string
  label: string
  description?: string
  disabled?: boolean
}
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

export function matchLabel(label: string, query: string, context?: number) {
  const key = query.normalize().trim().toLocaleLowerCase()
  if (!key) return label
  const text = label.normalize()
  const start = text.toLocaleLowerCase().indexOf(key)
  if (start < 0) return label
  const before = Array.from(text.slice(0, start))
  return (
    <>
      {context && before.length > context
        ? "…" + before.slice(-context).join("")
        : before.join("")}
      <mark className="bg-transparent font-semibold text-[var(--ui-secondary-fg,var(--foreground))] underline decoration-current/50 underline-offset-4">
        {text.slice(start, start + key.length)}
      </mark>
      {text.slice(start + key.length)}
    </>
  )
}

export function optionId(list: string, value: string) {
  return list + "-" + encodeURIComponent(value)
}

export function revealOption(list: HTMLElement, option: HTMLElement) {
  const box = list.getBoundingClientRect()
  const row = option.getBoundingClientRect()
  if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom + 4
  else if (row.top < box.top) list.scrollTop += row.top - box.top - 4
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
  highlight = "",
  emptyMessage = "검색 결과가 없어요.",
}: Options & {
  listId?: string
  active?: string
  onActivate?: (item: string) => void
  focusable?: boolean
  label: string
  highlight?: string
  emptyMessage?: string
}) {
  const generated = useId()
  const descriptionPrefix = useId()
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
  function activate(list: HTMLElement, item: ListBoxItem) {
    setFocused(item.value)
    onActivate?.(item.value)
    const option = document.getElementById(optionId(id, item.value))
    if (option) revealOption(list, option)
  }
  return (
    <div
      id={id}
      role="listbox"
      aria-label={label}
      aria-multiselectable={multiple || undefined}
      aria-activedescendant={
        focusable && enabled.some((item) => item.value === selected)
          ? optionId(id, selected)
          : undefined
      }
      tabIndex={focusable ? 0 : undefined}
      className="grid max-h-48 min-w-0 gap-0.5 overflow-auto overscroll-contain rounded-xl p-1 outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))]"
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
          activate(e.currentTarget, enabled[next])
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
          if (next) activate(e.currentTarget, next)
        }
      }}
    >
      {items.length ? (
        items.map((item) => (
          <div
            key={item.value}
            id={optionId(id, item.value)}
            role="option"
            data-slot="list-box-option"
            data-active={selected === item.value || undefined}
            aria-label={item.label}
            aria-describedby={
              item.description
                ? optionId(descriptionPrefix, item.value)
                : undefined
            }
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
              "flex min-h-9 items-center justify-between gap-2 rounded-lg px-2.5 text-sm pointer-coarse:min-h-11",
              item.description && "py-2",
              item.disabled ? "opacity-45" : "cursor-pointer",
              selected === item.value && "bg-accent text-accent-foreground",
              value.includes(item.value) && "font-semibold"
            )}
          >
            <span className="min-w-0 text-start wrap-anywhere break-keep">
              {matchLabel(item.label, highlight)}
              {item.description && (
                <span
                  id={optionId(descriptionPrefix, item.value)}
                  className="mt-0.5 block text-xs/4 font-normal text-muted-foreground"
                >
                  {item.description}
                </span>
              )}
            </span>
            <Check
              className={cn(
                "size-4 shrink-0 text-(--ui-secondary-fg,var(--foreground))",
                !value.includes(item.value) && "invisible"
              )}
              aria-hidden
            />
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
