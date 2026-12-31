// Adapted from src/components/ui/tag-group.tsx
"use client"

import { useLayoutEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { TagGroupProps } from "./props"
import { Tag } from "./tag"

import "./style.css"

export function useTagRemoval(
  items: TagGroupProps["tags"],
  onRemove: TagGroupProps["onRemove"]
) {
  const ref = useRef<HTMLDivElement>(null)
  const removed = useRef<{ index: number; value: string } | null>(null)
  useLayoutEffect(() => {
    const list = ref.current
    const pending = removed.current
    if (!list || !pending || items.some((item) => item.id === pending.value))
      return
    removed.current = null
    if (
      document.activeElement !== document.body &&
      !list.contains(document.activeElement)
    )
      return
    const buttons = list.querySelectorAll<HTMLButtonElement>("[data-remove]")
    const next =
      buttons[Math.min(pending.index, buttons.length - 1)] ??
      list.querySelector<HTMLElement>("button") ??
      list
    next?.focus({ preventScroll: true })
  }, [items])

  function remove(index: number) {
    const item = items[index]
    removed.current = { index, value: item.id }
    onRemove?.(item.id)
  }
  return { ref, remove }
}

export function TagGroup({
  tags,
  onRemove,
  onReorder,
  onAdd,
  label,
  readOnly,
}: TagGroupProps) {
  const { ref: group, remove } = useTagRemoval(tags, onRemove)
  function move(i: number, delta: number) {
    const ids = tags.map((t) => t.id)
    const [id] = ids.splice(i, 1)
    ids.splice(i + delta, 0, id)
    onReorder?.(ids)
  }
  return (
    <div
      className="smlee-tag-group"
      ref={group}
      role="group"
      aria-label={label}
      tabIndex={-1}
    >
      <strong>{label}</strong>
      <div>
        {tags.map((tag, i) => (
          <Tag key={tag.id} className="smlee-tag-group-tag">
            <span>{tag.label}</span>
            {!readOnly && onReorder && (
              <>
                <ControlButton
                  variant="plain"
                  type="button"
                  aria-label={tag.label + " 앞으로"}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ChevronLeft size={16} />
                </ControlButton>
                <ControlButton
                  variant="plain"
                  type="button"
                  aria-label={tag.label + " 뒤로"}
                  disabled={i === tags.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ChevronRight size={16} />
                </ControlButton>
              </>
            )}
            {!readOnly && onRemove && (
              <ControlButton
                variant="plain"
                type="button"
                data-remove
                aria-label={tag.label + " 삭제"}
                onClick={() => remove(i)}
                onKeyDown={(e) => {
                  if (e.key === "Delete") remove(i)
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight")
                    group.current
                      ?.querySelectorAll<HTMLButtonElement>("[data-remove]")
                      [i + (e.key === "ArrowLeft" ? -1 : 1)]?.focus()
                }}
              >
                <X size={18} />
              </ControlButton>
            )}
          </Tag>
        ))}
        {!readOnly && onAdd && (
          <ControlButton
            variant="plain"
            type="button"
            onClick={onAdd}
            aria-label="태그 추가"
          >
            <Plus size={20} />
          </ControlButton>
        )}
      </div>
    </div>
  )
}
