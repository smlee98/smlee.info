// Adapted from src/components/ui/tooltip.tsx
"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import type { TooltipProps } from "./props"

import "./style.css"

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delayDuration={delayDuration}
      {...props}
    />
  )
}

function TooltipRoot({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 6,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        collisionPadding={10}

        sideOffset={sideOffset}
        className={className}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </>
  )
}

export { TooltipRoot, TooltipTrigger, TooltipContent, TooltipProvider }

export function Tooltip({
  label,
  shortcut,
  children,
  side = "top",
}: TooltipProps) {
  return (
    <TooltipProvider delayDuration={210}>
      <TooltipRoot>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side={side} className="smlee-tooltip">
          {label} {shortcut && <kbd>{shortcut}</kbd>}
        </TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  )
}
