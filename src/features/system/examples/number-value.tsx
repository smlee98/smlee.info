"use client"

import { Balance } from "@/components/sml/number-value"

export default function Example({
  currency = "KRW",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof Balance>>, "initial"> = {}) {
  return <Balance {...props} currency={currency} />
}
