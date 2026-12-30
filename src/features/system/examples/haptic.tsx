"use client"

import { RouteCard } from "@/components/sml/flip-card"

export default function Example({ pattern }: { pattern?: string } = {}) {
  return <RouteCard initial="haptic" pattern={pattern} />
}
