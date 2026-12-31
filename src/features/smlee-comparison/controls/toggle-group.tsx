"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import styles from "./controls.module.css"
import { toggleVariants } from "./toggle"
import { cn } from "./utils"

function ToggleGroup({
  className,
  spacing = 2,
  orientation = "horizontal",
  children,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  spacing?: number
  orientation?: "horizontal" | "vertical"
}) {
  function select(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (
      props.type !== "single" ||
      !event.defaultPrevented ||
      ![
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Home",
        "End",
      ].includes(event.key)
    )
      return
    const group = event.currentTarget
    // The primitive moves focus after the key event.
    window.setTimeout(() => {
      const focused = group.ownerDocument.activeElement
      if (
        focused instanceof HTMLButtonElement &&
        group.contains(focused) &&
        focused.matches("[role=radio][aria-checked=false]:enabled")
      )
        focused.click()
    })
  }
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"

      data-spacing={spacing}
      data-orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(styles.group, className)}
      onKeyDown={select}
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
      data-label={typeof children === "string" ? children : undefined}
      className={cn(toggleVariants({ className }))}
      {...props}
    >
      <span>{children}</span>
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
