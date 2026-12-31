"use client"

import * as React from "react"
import { HoverCard as HoverCardPrimitive, Slot } from "radix-ui"

import { siteColorStyle } from "../color-tokens"
import styles from "./floating.module.css"
import { cn } from "./utils"

function HoverCard({
  openDelay = 220,
  closeDelay = 140,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return (
    <HoverCardPrimitive.Root
      data-slot="hover-card"
      openDelay={openDelay}
      closeDelay={closeDelay}
      {...props}
    />
  )
}

// React treats touchstart as passive. The button handles taps through its click event.
function PreviewAnchor(props: React.ComponentProps<typeof Slot.Root>) {
  return <Slot.Root {...props} onTouchStart={undefined} />
}

function HoverCardTrigger({
  children,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return (
    <HoverCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      {...props}
      asChild
    >
      <PreviewAnchor>{children}</PreviewAnchor>
    </HoverCardPrimitive.Trigger>
  )
}

function HoverCardContent({
  className,
  style,
  collisionPadding = 12,
  align = "center",
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        collisionPadding={collisionPadding}
        style={{ ...siteColorStyle, ...style }}
        align={align}
        sideOffset={sideOffset}
        className={cn(styles.panel, className)}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
