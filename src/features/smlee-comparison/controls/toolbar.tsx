"use client"

import type { ReactNode } from "react"
import {
  ToggleGroup as ToggleGroupPrimitive,
  Toolbar as ToolbarPrimitive,
} from "radix-ui"

import { Button } from "./button"
import styles from "./tools.module.css"

type Item = {
  id: string
  label: string
  icon: ReactNode
  active?: boolean | "mixed"
}

type ToolbarProps = {
  label: string
  items: Item[]
  onAction: (id: string) => void
  onEscape: () => void
  single?: boolean
  disabled?: boolean
}

export function Toolbar({
  label,
  items,
  onAction,
  onEscape,
  single = false,
  disabled = false,
}: ToolbarProps) {
  function keyDown(event: React.KeyboardEvent) {
    if (event.key !== "Escape") return
    event.preventDefault()
    event.stopPropagation()
    onEscape()
  }
  const options = items.map(({ id, label, icon, active }) => (
    <ToggleGroupPrimitive.Item
      key={id}
      data-slot="toolbar-item"
      className={styles.tool}
      aria-label={label}
      title={label}
      value={id}
      {...(active === "mixed" ? { "aria-pressed": "mixed" as const } : {})}
      onClick={() => onAction(id)}
    >
      {icon}
    </ToggleGroupPrimitive.Item>
  ))
  const props = {
    "aria-label": label,
    "data-slot": "toolbar",
    className: styles.toolbar,
    disabled,
    onKeyDown: keyDown,
  }
  return single ? (
    <ToggleGroupPrimitive.Root
      type="single"
      value={items.find((item) => item.active)?.id ?? ""}
      {...props}
    >
      {options}
    </ToggleGroupPrimitive.Root>
  ) : (
    <ToggleGroupPrimitive.Root
      type="multiple"
      role="toolbar"
      value={items
        .filter((item) => item.active === true)
        .map((item) => item.id)}
      {...props}
    >
      {options}
    </ToggleGroupPrimitive.Root>
  )
}

export function ActionBar({
  label,
  items,
  onAction,
  onEscape,
}: {
  label: string
  items: (Item & { disabled?: boolean })[]
  onAction: (id: string) => void
  onEscape: () => void
}) {
  return (
    <ToolbarPrimitive.Root
      className={styles.toolbar}
      aria-label={label}
      data-slot="toolbar"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault()
          event.stopPropagation()
          onEscape()
        }
      }}
    >
      {items.map(({ id, label, icon, disabled }) => (
        <ToolbarPrimitive.Button key={id} asChild disabled={disabled}>
          <Button
            type="button"
            aria-label={label}
            title={label}
            disabled={disabled}
            onClick={(event) => {
              const button = event.currentTarget
              onAction(id)
              requestAnimationFrame(() => {
                if (button.disabled)
                  button.parentElement
                    ?.querySelector<HTMLButtonElement>("button:enabled")
                    ?.focus()
              })
            }}
          >
            {icon}
          </Button>
        </ToolbarPrimitive.Button>
      ))}
    </ToolbarPrimitive.Root>
  )
}
