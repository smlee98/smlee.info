// Adapted from src/components/ui/select.tsx
"use client"

import * as React from "react"
import { useRef, useState } from "react"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/primitives/native-select"

import type { SelectProps } from "./props"

import "./style.css"

function SelectControl({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  children,
  asChild,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      asChild={asChild}
      className={className}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {children}
          <SelectPrimitive.Icon asChild>
            <ChevronDownIcon />
          </SelectPrimitive.Icon>
        </>
      )}
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "item-aligned",
  align = "center",
  sideOffset = 5,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Content
      data-slot="select-content"
      data-align-trigger={position === "item-aligned"}
      className={className}
      sideOffset={sideOffset}
      position={position}
      align={align}
      {...props}
    >
      <SelectPrimitive.Viewport data-position={position}>
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={className}
      {...props}
    >
      <span>
        <SelectPrimitive.ItemIndicator>
          <CheckIcon />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

export { SelectControl, SelectTrigger, SelectContent, SelectItem }

export function Select({
  value,
  options,
  onChange,
  label,
  native,
  inline,
  confirm,
}: SelectProps) {
  const [open, setOpen] = useState(false),
    [draft, setDraft] = useState(value),
    trigger = useRef<HTMLButtonElement>(null),
    keepOpen = useRef(false)
  const selected = options.find((o) => o.id === value)?.label ?? "선택해 주세요"
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return (
    <div className={"smlee-select" + (inline ? " smlee-select-inline" : "")}>
      {native ? (
        <NativeSelect
          plain
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <NativeSelectOption key={o.id} disabled={o.disabled} value={o.id}>
              {o.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : (
        <SelectControl
          open={open}
          value={confirm && open ? draft : value}
          onOpenChange={(next) => {
            if (!next && keepOpen.current) {
              keepOpen.current = false
              return
            }
            if (next) setDraft(value)
            setOpen(next)
          }}
          onValueChange={(next) => {
            if (confirm) {
              keepOpen.current = true
              setDraft(next)
            } else onChange(next)
          }}
        >
          <SelectTrigger ref={trigger} aria-label={label + " " + selected}>
            {selected}
          </SelectTrigger>
          <SelectContent
            position="popper"
            sideOffset={8}
            aria-label={label}
            className="smlee-select-popup"
            onKeyDownCapture={(e) => {
              if (!confirm || e.key !== "Tab") return
              e.preventDefault()
              const actions =
                e.currentTarget.querySelectorAll<HTMLButtonElement>(
                  ".smlee-select-actions button"
                )
              const index = Array.from(actions).indexOf(
                e.target as HTMLButtonElement
              )
              if (index === -1) actions[e.shiftKey ? 1 : 0]?.focus()
              else if (index === (e.shiftKey ? 0 : 1))
                e.currentTarget
                  .querySelector<HTMLElement>(
                    '[data-state="checked"][role="option"]'
                  )
                  ?.focus()
              else actions[e.shiftKey ? 0 : 1]?.focus()
            }}
          >
            {options.map((o) => (
              <SelectItem key={o.id} disabled={o.disabled} value={o.id}>
                {o.label}
              </SelectItem>
            ))}
            {confirm && (
              <div className="smlee-select-actions">
                <ControlButton variant="plain" type="button" onClick={close}>
                  취소
                </ControlButton>
                <ControlButton
                  variant="plain"
                  type="button"
                  onClick={() => {
                    onChange(draft)
                    close()
                  }}
                >
                  적용
                </ControlButton>
              </div>
            )}
          </SelectContent>
        </SelectControl>
      )}
    </div>
  )
}
