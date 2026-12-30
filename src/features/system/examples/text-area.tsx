"use client"

import { AreaExample } from "@/components/sml/input-examples"

export default function Example({
  rows = 2,
  maxLength = 120,
  disabled = false,
  ...props
}: NonNullable<React.ComponentProps<typeof AreaExample>> = {}) {
  return (
    <AreaExample
      {...props}
      rows={rows}
      maxLength={maxLength}
      disabled={disabled}
    />
  )
}
