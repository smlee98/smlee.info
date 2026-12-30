"use client"

import { Notifications } from "@/components/sml/badge"

export default function Example({
  count = 8,
  variant = "destructive",
  size = "default",
  placement = "top",
  ...props
}: Omit<
  NonNullable<React.ComponentProps<typeof Notifications>>,
  "initial"
> = {}) {
  return (
    <Notifications
      {...props}
      count={count}
      variant={variant}
      size={size}
      placement={placement}
    />
  )
}
