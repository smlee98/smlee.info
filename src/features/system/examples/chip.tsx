"use client"

import { Notifications } from "@/components/sml/badge"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof Notifications>>,
    "initial"
  > = {}
) {
  return <Notifications {...props} initial="status" />
}
