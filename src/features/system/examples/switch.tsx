"use client"

import { SwitchExample } from "@/components/sml/switch-examples"

export default function Example({
  size = "default",
  comments = true,
  digest = false,
  disabled = false,
  ...props
}: NonNullable<React.ComponentProps<typeof SwitchExample>> = {}) {
  return (
    <SwitchExample
      {...props}
      size={size}
      comments={comments}
      digest={digest}
      disabled={disabled}
    />
  )
}
