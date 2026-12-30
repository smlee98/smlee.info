"use client"

import { RouteCard } from "@/components/sml/flip-card"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof RouteCard>>,
    "initial"
  > = {}
) {
  return <RouteCard {...props} initial="light" />
}
