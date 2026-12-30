"use client"

import { Participants } from "@/components/sml/avatar-group"

export default function Example({
  size = "lg",
  square = false,
  fallback = false,
  status = "none",
  ...props
}: Omit<
  NonNullable<React.ComponentProps<typeof Participants>>,
  "initial"
> = {}) {
  return (
    <Participants
      {...props}
      size={size}
      square={square}
      fallback={fallback}
      status={status}
      initial="single"
    />
  )
}
