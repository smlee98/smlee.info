"use client"

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const DrawerDismissContext = createContext<(() => void) | undefined>(undefined)

function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ComponentProps<typeof Sheet>) {
  const [internal, setInternal] = useState(defaultOpen ?? false)
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternal(next)
    onOpenChange?.(next)
  }
  return (
    <DrawerDismissContext.Provider value={() => setOpen(false)}>
      <Sheet open={open ?? internal} onOpenChange={setOpen} {...props} />
    </DrawerDismissContext.Provider>
  )
}
const DrawerTrigger = SheetTrigger
const DrawerClose = SheetClose
const DrawerPortal = SheetPortal
const DrawerOverlay = SheetOverlay
const DrawerHeader = SheetHeader
const DrawerFooter = SheetFooter
const DrawerTitle = SheetTitle
const DrawerDescription = SheetDescription

function DrawerContent({
  children,
  className,
  side = "bottom",
  footer,
  scrollLabel,
  snapPoints = [46, 82],
  snapIndex,
  defaultSnapIndex = 0,
  onSnapIndexChange,
  dismissible = true,
  style,
  onAnimationStart,
  ...props
}: ComponentProps<typeof SheetContent> & {
  footer?: ReactNode
  scrollLabel?: string
  snapPoints?: number[]
  snapIndex?: number
  defaultSnapIndex?: number
  onSnapIndexChange?: (index: number) => void
  dismissible?: boolean
}) {
  const dismiss = useContext(DrawerDismissContext)
  const [internal, setInternal] = useState(defaultSnapIndex)
  const drag = useRef<{
    pointer: number
    start: number
    startedAt: number
  } | null>(null)
  const [delta, setDelta] = useState<number | null>(null)
  const sizes = [
    ...new Set(
      snapPoints
        .filter(Number.isFinite)
        .map((point) => Math.min(95, Math.max(25, point)))
    ),
  ].sort((a, b) => a - b)
  if (sizes.length === 0) sizes.push(46, 82)
  const index = Math.max(
    0,
    Math.min(sizes.length - 1, Math.round(snapIndex ?? internal) || 0)
  )
  const snap = (target: number) => {
    const next = Math.max(0, Math.min(sizes.length - 1, target))
    if (next === index) return
    if (snapIndex === undefined) setInternal(next)
    onSnapIndexChange?.(next)
  }
  const end = (event: PointerEvent<HTMLButtonElement>, commit: boolean) => {
    if (drag.current?.pointer !== event.pointerId) return
    const { start, startedAt } = drag.current
    const distance = start - event.clientY
    const elapsed = Math.max(1, event.timeStamp - startedAt)
    drag.current = null
    setDelta(null)
    if (!commit) return
    if (
      index === 0 &&
      dismissible &&
      dismiss &&
      (distance < -88 || (distance < -42 && -distance / elapsed > 0.45))
    ) {
      event.currentTarget
        .closest<HTMLElement>("[data-ui-sheet-panel]")
        ?.style.setProperty("--sheet-dismiss-offset", `${-distance}px`)
      dismiss()
    } else if (Math.abs(distance) > 24) snap(index + (distance > 0 ? 1 : -1))
  }

  return (
    <SheetContent
      {...props}
      side={side}
      data-ui-drawer=""
      onAnimationStart={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === "ui-sheet-in"
        )
          event.currentTarget.style.removeProperty("--sheet-dismiss-offset")
        onAnimationStart?.(event)
      }}
      style={
        side === "bottom"
          ? {
              height: `calc(${sizes[index]}dvh + ${index === 0 ? Math.max(0, delta ?? 0) : (delta ?? 0)}px)`,
              translate:
                index === 0 && delta !== null && delta < 0
                  ? `0 ${-delta}px`
                  : undefined,
              ...style,
            }
          : style
      }
      className={cn(
        "min-h-0 overflow-hidden px-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
        side === "bottom" && "max-h-[95dvh]",
        delta === null
          ? "transition-[height,translate] duration-(--ui-settle) ease-(--ui-ease) motion-reduce:transition-none"
          : "transition-none",
        className
      )}
    >
      {side === "bottom" && (
        <button
          type="button"
          className="mx-auto grid h-9 w-20 shrink-0 touch-none place-items-center rounded-full select-none focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="높이 조절"
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary || drag.current) return
            drag.current = {
              pointer: event.pointerId,
              start: event.clientY,
              startedAt: event.timeStamp,
            }
            event.currentTarget.setPointerCapture(event.pointerId)
            setDelta(0)
          }}
          onPointerMove={(event) => {
            if (drag.current?.pointer === event.pointerId)
              setDelta(drag.current.start - event.clientY)
          }}
          onPointerUp={(event) => end(event, true)}
          onPointerCancel={(event) => end(event, false)}
          onLostPointerCapture={(event) => end(event, false)}
          onClick={(event) => {
            if (!event.detail) snap((index + 1) % sizes.length)
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault()
              snap(index + (event.key === "ArrowUp" ? 1 : -1))
            }
          }}
        >
          <span className="h-1 w-10 rounded-full bg-muted-foreground/30" />
        </button>
      )}
      <div
        data-slot="drawer-body"
        role={scrollLabel ? "region" : undefined}
        tabIndex={scrollLabel ? 0 : undefined}
        aria-label={scrollLabel}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {children}
      </div>
      {footer && (
        <DrawerFooter className="mt-0 shrink-0 border-t border-border/70 px-0 pt-3 pb-0">
          {footer}
        </DrawerFooter>
      )}
    </SheetContent>
  )
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
