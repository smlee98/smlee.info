"use client"

import { Trend } from "@/components/sml/line-chart"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Trend>>, "initial"> = {}
) {
  return <Trend {...props} initial="tooltip" />
}
