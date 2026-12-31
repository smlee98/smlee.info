"use client"

import * as React from "react"
import { cva } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"

import styles from "./controls.module.css"
import { cn } from "./utils"

const toggleVariants = cva(styles.toggle)
function Toggle({
  className,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
