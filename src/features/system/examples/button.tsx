"use client"

import { ButtonExample } from "@/components/sml/button-examples"

export default function Example({
  variant = "default",
  size = "lg",
  loading = false,
  radius = "default",
  disabled = false,
  ...props
}: NonNullable<React.ComponentProps<typeof ButtonExample>> = {}) {
  return (
    <ButtonExample
      {...props}
      variant={variant}
      size={size}
      loading={loading}
      radius={radius}
      disabled={disabled}
    />
  )
}
