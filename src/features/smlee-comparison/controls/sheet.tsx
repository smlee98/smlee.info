"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "radix-ui"

import { siteColorStyle } from "../color-tokens"
import { Button } from "./button"
import styles from "./panels.module.css"
import { cn } from "./utils"

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(styles.overlay, className)}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  style,
  side = "bottom",
  onDismiss,
  onCloseAutoFocus,
  resizable = true,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "right" | "bottom"
  resizable?: boolean
  onDismiss?: () => void
}) {
  const [expanded, setExpanded] = React.useState(false)
  const [offset, setOffset] = React.useState<number | null>(null)
  const drag = React.useRef<{ pointer: number; start: number } | null>(null)
  const didDrag = React.useRef(false)

  function reset() {
    drag.current = null
    setOffset(null)
  }

  function move(event: React.PointerEvent<HTMLButtonElement>) {
    const start = drag.current
    if (!start || start.pointer !== event.pointerId) return
    const distance = event.clientY - start.start
    if (Math.abs(distance) > 5) didDrag.current = true
    if (didDrag.current) setOffset(distance)
  }

  function finish(event: React.PointerEvent<HTMLButtonElement>) {
    const start = drag.current
    if (!start || start.pointer !== event.pointerId) return
    const distance = event.clientY - start.start
    reset()
    if (Math.abs(distance) <= 5) return
    didDrag.current = true
    if (resizable && distance < -34) setExpanded(true)
    if (distance > 34) {
      if (expanded) setExpanded(false)
      else if (distance > 72) onDismiss?.()
    }
  }

  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        data-expanded={expanded}
        data-resizable={resizable}
        onCloseAutoFocus={(event) => {
          reset()
          setExpanded(false)
          onCloseAutoFocus?.(event)
        }}
        data-dragging={offset !== null}
        className={cn(styles.panel, styles.sheet, className)}
        style={
          {
            ...siteColorStyle,
            "--offset": (offset ?? 0) + "px",
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {side === "bottom" && (
          <Button
            type="button"
            className={styles.grip}
            aria-label={
              !resizable
                ? "시트 닫기"
                : expanded
                  ? "시트 줄이기"
                  : "시트 펼치기"
            }
            aria-expanded={resizable ? expanded : undefined}
            onPointerDownCapture={(event) => {
              if (!event.isPrimary || event.button !== 0) return
              event.stopPropagation()
              didDrag.current = false
              event.currentTarget.setPointerCapture(event.pointerId)
              drag.current = { pointer: event.pointerId, start: event.clientY }
            }}
            onPointerMoveCapture={move}
            onPointerUpCapture={finish}
            onPointerCancel={reset}
            onLostPointerCapture={reset}
            onClick={(event) => {
              if (event.detail && didDrag.current) return
              if (resizable) setExpanded(!expanded)
              else onDismiss?.()
            }}
            onKeyDown={(event) => {
              if (!resizable) return
              if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
              event.preventDefault()
              setExpanded(event.key === "ArrowUp")
            }}
          >
            <span aria-hidden="true" />
          </Button>
        )}
        {children}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(styles.footer, className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(styles.title, className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn(styles.description, className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetPortal,
  SheetOverlay,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetContent,
}
