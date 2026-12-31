// Adapted from src/components/ui/toggle-group.tsx
"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

import type { SegmentProps } from "./props"

import "./style.css"

function ToggleGroup({
  className,
  orientation = "horizontal",
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      orientation={orientation}
      data-orientation={orientation}
      className={cn(className)}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(className)}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }

export function Segment({
  options,
  value,
  onChange,
  label,
  equalWidth,
}: SegmentProps) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next)
      }}
      className="smlee-segment"
      role="radiogroup"
      aria-label={label}
      data-equal={equalWidth}
    >
      {options.map((o, i) => (
        <ToggleGroupItem
          value={o.id}
          key={o.id}
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return
            e.preventDefault()
            const next =
              (i + (e.key === "ArrowLeft" ? -1 : 1) + options.length) %
              options.length
            onChange(options[next].id)
            e.currentTarget.parentElement
              ?.querySelectorAll("button")
              [next]?.focus()
          }}
        >
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
