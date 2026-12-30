"use client"

import { Reading } from "@/components/sml/markdown"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Reading>>, "initial"> = {}
) {
  return <Reading {...props} initial="code" />
}
