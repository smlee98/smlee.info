// Adapted from src/components/ui/hover-card.tsx
"use client"

import * as React from "react"
import { HoverCard as HoverCardPrimitive, Slot } from "radix-ui"

const HoverIntent = React.createContext<(() => void) | null>(null)

function HoverCard({
  open,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  // A controlled click can open and close before Radix's focus/hover delay
  // elapses. Once opened, accept another delayed open only on fresh input.
  const requested = React.useRef(false)
  const requestOpen = React.useCallback(() => {
    requested.current = true
  }, [])
  React.useLayoutEffect(() => {
    if (open) requested.current = false
  }, [open])
  return (
    <HoverIntent.Provider value={open === false ? requestOpen : null}>
      <HoverCardPrimitive.Root
        data-slot="hover-card"
        {...props}
        open={open}
        onOpenChange={(next) => {
          if (next && open === false && !requested.current) return
          onOpenChange?.(next)
        }}
      />
    </HoverIntent.Provider>
  )
}

type AnchorProps = React.ComponentProps<"a">

function HoverCardAnchor({
  asChild,
  touchStart,
  ...props
}: AnchorProps & {
  asChild?: boolean
  touchStart?: AnchorProps["onTouchStart"]
}) {
  const Anchor = asChild ? Slot.Root : "a"
  return <Anchor {...props} onTouchStart={touchStart} />
}

function HoverCardTrigger({
  asChild,
  children,
  onTouchStart,
  onFocus,
  onPointerEnter,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  const requestOpen = React.useContext(HoverIntent)
  return (
    <HoverCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      {...props}
      asChild
      onFocus={(event) => {
        onFocus?.(event)
        if (!event.defaultPrevented) requestOpen?.()
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (!event.defaultPrevented && event.pointerType !== "touch")
          requestOpen?.()
      }}
    >
      <HoverCardAnchor asChild={asChild} touchStart={onTouchStart}>
        {children}
      </HoverCardAnchor>
    </HoverCardPrimitive.Trigger>
  )
}

function HoverCardContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <>
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"

        align={align}
        sideOffset={sideOffset}
        className={className}
        {...props}
      />
    </>
  )
}

export { HoverIntent, HoverCard, HoverCardTrigger, HoverCardContent }
