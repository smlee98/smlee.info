"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "radix-ui"

import styles from "./reactions.module.css"
import { cn } from "./utils"

function ToggleButton({
  className,
  icon,
  children,
  onPressedChange,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & {
  icon: React.ReactNode
}) {
  const [activated, setActivated] = React.useState(false)
  return (
    <TogglePrimitive.Root
      data-slot="toggle-button"
      data-activated={activated || undefined}
      onPressedChange={(value) => {
        setActivated(true)
        onPressedChange?.(value)
      }}
      className={cn(styles.toggle, className)}
      {...props}
    >
      <span aria-hidden className={styles.icon}>
        {icon}
      </span>
      {children}
    </TogglePrimitive.Root>
  )
}

export { ToggleButton }
