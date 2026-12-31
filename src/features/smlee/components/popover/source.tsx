// Adapted from src/components/ui/popover.tsx
"use client"

import * as React from "react"
import { useRef } from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { ActionButton as Action } from "@/features/smlee/components/button"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card"
import type { PopoverProps } from "./props"

import "./style.css"

function PopoverRoot({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  collisionPadding = 12,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <>
      <PopoverPrimitive.Content
        data-slot="popover-content"

        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={className}
        {...props}
      />
    </>
  )
}

export { PopoverRoot, PopoverTrigger, PopoverContent }

export function Popover({
  open,
  onOpen,
  trigger,
  content,
  mode,
  onSelect,
}: PopoverProps) {
  const button = useRef<HTMLButtonElement>(null)
  const preview = mode === "preview"
  const body = (
    <div
      onClick={(e) => {
        const key = (e.target as HTMLElement).closest<HTMLElement>(
          "[data-choice]"
        )?.dataset.choice
        if (key) {
          onSelect?.(key)
          onOpen(false)
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          button.current?.focus()
          onOpen(false)
        }
      }}
    >
      {content}
    </div>
  )
  const call = (
    <Action ref={button} variant="secondary" aria-expanded={open}>
      {trigger}
    </Action>
  )
  return (
    <div className="smlee-popover">
      {preview ? (
        <HoverCard
          open={open}
          onOpenChange={onOpen}
          openDelay={150}
          closeDelay={200}
        >
          <HoverCardTrigger asChild>{call}</HoverCardTrigger>
          <HoverCardContent className="smlee-popover-body" align="start">
            {body}
          </HoverCardContent>
        </HoverCard>
      ) : (
        <PopoverRoot open={open} onOpenChange={onOpen}>
          <PopoverTrigger asChild>{call}</PopoverTrigger>
          <PopoverContent className="smlee-popover-body" align="start">
            {body}
          </PopoverContent>
        </PopoverRoot>
      )}
    </div>
  )
}
