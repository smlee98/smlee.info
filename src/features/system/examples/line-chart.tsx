"use client"

import { Trend } from "@/components/sml/line-chart"

export default function Example({
  dataset = "기본",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof Trend>>, "initial"> = {}) {
  return <Trend {...props} dataset={dataset} />
}
