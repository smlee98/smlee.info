"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

import styles from "./choice.module.css"
import { cn } from "./utils"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(styles.control, styles.checkbox, className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        forceMount
        data-slot="checkbox-indicator"
        className={styles.mark}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            className={styles.check}
            d="M4.8 10.1 8.4 13.7 15.2 6.5"
            pathLength="1"
          />
          <path className={styles.dash} d="M5.5 10h9" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
