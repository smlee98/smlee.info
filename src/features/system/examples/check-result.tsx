"use client"

import { SaveNotice } from "@/components/sml/toast"

export default function Example({
  variant = "ring",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof SaveNotice>>, "initial"> = {}) {
  return <SaveNotice {...props} variant={variant} initial="check" />
}
