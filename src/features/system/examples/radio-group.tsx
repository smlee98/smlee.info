"use client"

import { RadioExample } from "@/components/sml/radio-group-examples"

export default function Example({
  delivery = "일반 배송",
  disabled = false,
  ...props
}: NonNullable<React.ComponentProps<typeof RadioExample>> = {}) {
  return <RadioExample {...props} delivery={delivery} disabled={disabled} />
}
