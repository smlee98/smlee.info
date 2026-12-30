"use client"

import { Participants } from "@/components/sml/avatar-group"

export default function Example({
  max = 3,
  ...props
}: Omit<
  NonNullable<React.ComponentProps<typeof Participants>>,
  "initial"
> = {}) {
  return <Participants {...props} max={max} />
}
