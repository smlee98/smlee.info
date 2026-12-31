import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import styles from "./identity.module.css"
import { cn } from "./utils"

const badgeVariants = cva(styles.badge, {
  variants: {
    tone: {
      neutral: styles.neutral,
      primary: styles.primary,
      success: styles.success,
      warning: styles.warning,
      danger: styles.danger,
    },
  },
  defaultVariants: { tone: "neutral" },
})

function Badge({
  className,
  tone = "neutral",
  count,
  limit = 99,
  children,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
    count?: number
    limit?: number
  }) {
  if (count !== undefined && (!Number.isFinite(count) || count < 1)) return null
  const maximum = Number.isFinite(limit) ? Math.max(1, Math.floor(limit)) : 99
  const Comp = asChild && count === undefined ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-tone={tone}
      data-count={count !== undefined || undefined}
      aria-label={count !== undefined ? String(Math.floor(count)) : undefined}
      className={cn(badgeVariants({ tone }), className)}
      {...props}
    >
      {count === undefined
        ? children
        : count > maximum
          ? maximum + "+"
          : Math.floor(count)}
    </Comp>
  )
}

export { Badge, badgeVariants }
