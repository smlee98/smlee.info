"use client"

import { Metrics } from "@/components/sml/kpi"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Metrics>>, "initial"> = {}
) {
  return <Metrics {...props} initial="trend" />
}
