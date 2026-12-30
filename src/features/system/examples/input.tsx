"use client"

import { InputExample } from "@/components/sml/input-examples"

export default function Example({
  variant = "default",
  invalid = false,
  readOnly = false,
  size = "default",
  disabled = false,
  clearable = true,
  ...props
}: NonNullable<React.ComponentProps<typeof InputExample>> = {}) {
  return (
    <InputExample
      {...props}
      variant={variant}
      invalid={invalid}
      readOnly={readOnly}
      size={size}
      disabled={disabled}
      clearable={clearable}
    />
  )
}
