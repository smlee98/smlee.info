"use client"

import { Trend } from "@/components/sml/line-chart"

export default function Example({
  stacked = false,
  dataset = "기본",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof Trend>>, "initial"> = {}) {
  return <Trend {...props} stacked={stacked} dataset={dataset} initial="area" />
}
