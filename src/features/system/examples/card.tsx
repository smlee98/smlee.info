"use client"

import { Library } from "@/components/sml/card"

export default function Example({
  size = "sm",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof Library>>, "initial"> = {}) {
  return <Library {...props} size={size} />
}
