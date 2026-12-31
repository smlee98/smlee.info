// Adapted from src/components/ui/list-box.tsx
"use client"

import { useId, useState } from "react"
import { Check } from "lucide-react"

import { ActionButton as Button } from "@/features/smlee/components/button"

import type { ListBoxProps } from "./props"

import "./style.css"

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
export function optionId(list: string, value: string) {
  return list + "-" + encodeURIComponent(value)
}

export function revealOption(list: HTMLElement, option: HTMLElement) {
  const box = list.getBoundingClientRect()
  const row = option.getBoundingClientRect()
  if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom + 4
  else if (row.top < box.top) list.scrollTop += row.top - box.top - 4
}

export function ListBoxControl({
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
  const descriptionPrefix = useId()
  const id = itemId ?? generated
  const [focused, setFocused] = useState("")
  const selected =
    active ??
    (items.some((item) => item.value === focused && !item.disabled)
      ? focused
      : (items.find((item) => !item.disabled && value.includes(item.value))
          ?.value ??
        items.find((item) => !item.disabled)?.value ??
        ""))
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
      className="smlee-list-options"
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
          <Button
            type="button"
            variant="plain"
            tabIndex={-1}
            disabled={item.disabled}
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
            onClick={(e) => {
              choose(item)
              setFocused(item.value)
              if (focusable)
                e.currentTarget.parentElement?.focus({ preventScroll: true })
            }}
          >
            <span>
              {item.label}
              {item.description && (
                <span
                  id={optionId(descriptionPrefix, item.value)}
                  className="smlee-muted"
                >
                  {item.description}
                </span>
              )}
            </span>
            {value.includes(item.value) && <Check size={21} aria-hidden />}
          </Button>
        ))
      ) : (
        <span className="smlee-muted" role="status">
          {emptyMessage}
        </span>
      )}
    </div>
  )
}

export function ListBox({
  items,
  selected,
  onChange,
  multiple,
  label,
}: ListBoxProps) {
  return (
    <div className="smlee-list-box">
      <strong>{label}</strong>
      <ListBoxControl
        label={label}
        items={items.map(({ id, ...item }) => ({ ...item, value: id }))}
        value={selected}
        multiple={multiple}
        onValueChange={onChange}
        emptyMessage="선택할 항목이 없어요."
      />
      <output>{selected.length}개 선택</output>
    </div>
  )
}
