"use client"

import { Metrics } from "@/components/sml/kpi"

export default function Example({
  baseline = "지난달",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof Metrics>>, "initial"> = {}) {
  return <Metrics {...props} baseline={baseline} />
}
