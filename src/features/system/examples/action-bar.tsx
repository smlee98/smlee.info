"use client"

import { EditingTools } from "@/components/sml/toolbar"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof EditingTools>>,
    "initial"
  > = {}
) {
  return <EditingTools {...props} initial="rows" />
}
