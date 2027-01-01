"use client"

import * as React from "react"
import { X } from "lucide-react"
import { Toggle as TogglePrimitive } from "radix-ui"

import styles from "./filter-chip.module.css"
import { cn } from "./utils"

function FilterChip({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root>) {
  return (
    <TogglePrimitive.Root
      data-slot="filter-chip"
      className={cn(styles.chip, className)}
      {...props}
    >
      {children}
      <X size={16} aria-hidden />
    </TogglePrimitive.Root>
  )
}

export { FilterChip }
