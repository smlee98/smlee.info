"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { siteColorStyle } from "../color-tokens"
import styles from "./floating.module.css"
import { cn } from "./utils"

function TooltipProvider({
  delayDuration = 350,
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

const OpenHint = React.createContext<(() => void) | undefined>(undefined)

function Tooltip({
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const [visible, setVisible] = React.useState(defaultOpen ?? false)
  function change(next: boolean) {
    setVisible(next)
    onOpenChange?.(next)
  }
  return (
    <OpenHint.Provider value={() => change(true)}>
      <TooltipPrimitive.Root
        data-slot="tooltip"
        open={open ?? visible}
        onOpenChange={change}
        {...props}
      />
    </OpenHint.Provider>
  )
}

function TooltipTrigger({
  className,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onClick,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  const show = React.useContext(OpenHint)
  const timer = React.useRef<number | undefined>(undefined)
  const held = React.useRef(false)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      className={cn(styles.tipTrigger, className)}
      type="button"
      onPointerDown={(event) => {
        held.current = false
        onPointerDown?.(event)
        if (event.pointerType !== "touch" || event.defaultPrevented) return
        timer.current = window.setTimeout(() => {
          held.current = true
          show?.()
        }, 450)
      }}
      onPointerUp={(event) => {
        window.clearTimeout(timer.current)
        onPointerUp?.(event)
      }}
      onPointerCancel={(event) => {
        window.clearTimeout(timer.current)
        onPointerCancel?.(event)
      }}
      onClick={(event) => {
        if (held.current && event.detail > 0) {
          event.preventDefault()
          held.current = false
          return
        }
        onClick?.(event)
      }}
      {...props}
    />
  )
}

function TooltipContent({
  className,
  style,
  collisionPadding = 12,
  sideOffset = 8,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        collisionPadding={collisionPadding}
        style={{ ...siteColorStyle, ...style }}
        sideOffset={sideOffset}
        className={cn(styles.tooltip, className)}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className={styles.arrow} />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent }
