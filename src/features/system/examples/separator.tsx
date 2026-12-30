"use client"

import { Subscription } from "@/components/sml/surface"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof Subscription>>,
    "initial"
  > = {}
) {
  return <Subscription {...props} initial="separator" />
}
