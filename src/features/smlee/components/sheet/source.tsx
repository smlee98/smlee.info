// Adapted from src/components/ui/sheet.tsx
"use client"

import * as React from "react"
import { useRef } from "react"
import { X } from "lucide-react"
import { Dialog as SheetPrimitive } from "radix-ui"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { SheetProps } from "./props"

import "./style.css"

function SheetRoot({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={className ?? "smlee-sheet-overlay"}

      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
}) {
  return (
    <>
      <SheetOverlay data-side={side} />
      <SheetPrimitive.Content
        data-slot="sheet-content"

        data-side={side}
        className={className}
        {...props}
      >
        {children}
      </SheetPrimitive.Content>
    </>
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={className}
      {...props}
    />
  )
}

export { SheetRoot, SheetContent, SheetTitle }

export function Sheet({
  open,
  edge,
  height,
  onHeight,
  onClose,
  children,
}: SheetProps) {
  const start = useRef<{ y: number; h: number } | null>(null)
  return (
    <SheetRoot
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose()
      }}
    >
      <SheetContent
        className="smlee-sheet"
        data-edge={edge}
        side={edge}
        aria-describedby={undefined}
        style={{ height: edge === "bottom" ? height + "dvh" : "100dvh" }}
      >
        <header>
          {edge === "bottom" && (
            <Action
              variant="plain"
              className="smlee-sheet-handle"
              aria-label={height > 50 ? "접기" : "펼치기"}
              onClick={() => onHeight(height > 50 ? 40 : 85)}
              onPointerDown={(e) => {
                start.current = { y: e.clientY, h: height }
                e.currentTarget.setPointerCapture(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (start.current)
                  onHeight(
                    Math.min(
                      85,
                      Math.max(
                        40,
                        start.current.h +
                          ((start.current.y - e.clientY) * 100) / innerHeight
                      )
                    )
                  )
              }}
              onPointerUp={(e) => {
                if (start.current) {
                  const moved = Math.abs(e.clientY - start.current.y) > 4
                  start.current = null
                  if (moved) {
                    onHeight(height > 62 ? 85 : 40)
                    e.currentTarget.dataset.dragged = "yes"
                  }
                }
              }}
              onPointerCancel={() => {
                if (start.current) onHeight(start.current.h)
                start.current = null
              }}
              onClickCapture={(e) => {
                if (e.currentTarget.dataset.dragged) {
                  delete e.currentTarget.dataset.dragged
                  e.stopPropagation()
                }
              }}
            />
          )}
          <SheetTitle>이용 정보</SheetTitle>
          <Action variant="icon" aria-label="닫기" onClick={onClose}>
            <X />
          </Action>
        </header>
        <div className="smlee-sheet-scroll">{children}</div>
      </SheetContent>
    </SheetRoot>
  )
}
