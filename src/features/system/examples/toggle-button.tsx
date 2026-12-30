"use client"

import { ToggleExample } from "@/components/sml/toggle-button-examples"

export default function Example({
  variant = "default",
  size = "default",
  pressed = false,
  disabled = false,
  ...props
}: NonNullable<React.ComponentProps<typeof ToggleExample>> = {}) {
  return (
    <ToggleExample
      {...props}
      variant={variant}
      size={size}
      pressed={pressed}
      disabled={disabled}
    />
  )
}
