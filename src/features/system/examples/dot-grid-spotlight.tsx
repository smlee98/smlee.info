"use client"

import { RouteCard } from "@/components/sml/flip-card"

export default function Example({
  spacing,
  radius,
  size,
}: { spacing?: string; radius?: string; size?: string } = {}) {
  return (
    <RouteCard initial="dots" spacing={spacing} radius={radius} size={size} />
  )
}
