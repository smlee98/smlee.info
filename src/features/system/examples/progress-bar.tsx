"use client"

import { FileProgress } from "@/components/sml/progress-bar"

export default function Example({
  start = 60,
  size = 8,
  indeterminate = false,
  ...props
}: Omit<
  NonNullable<React.ComponentProps<typeof FileProgress>>,
  "initial"
> = {}) {
  return (
    <FileProgress
      {...props}
      start={start}
      size={size}
      indeterminate={indeterminate}
    />
  )
}
