"use client"

import { Response } from "@/components/sml/streaming-text"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof Response>>,
    "initial"
  > = {}
) {
  return <Response {...props} initial="shimmer" />
}
