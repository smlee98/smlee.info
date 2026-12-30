"use client"

import { FileProgress } from "@/components/sml/progress-bar"

export default function Example({
  percent = 60,
  weight = 4,
  size = 56,
  indeterminate = false,
  ...props
}: Omit<
  NonNullable<React.ComponentProps<typeof FileProgress>>,
  "initial"
> = {}) {
  return (
    <FileProgress
      {...props}
      percent={percent}
      weight={weight}
      size={size}
      indeterminate={indeterminate}
      initial="circle"
    />
  )
}
