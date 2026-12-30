"use client"

import { Balance } from "@/components/sml/number-value"

export default function Example({
  count = "1299",
  step = "1",
  duration = "0.4",
  update,
}: {
  count?: string
  step?: string
  duration?: string
  update?: (key: string, value: string) => void
} = {}) {
  return (
    <Balance
      initial="roll"
      initialValue={Number(count)}
      count={update ? Number(count) : undefined}
      step={Number(step)}
      duration={Number(duration)}
      onCountChange={
        update ? (value) => update("count", String(value)) : undefined
      }
    />
  )
}
