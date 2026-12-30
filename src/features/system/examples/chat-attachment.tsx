"use client"

import { Composer } from "@/components/sml/prompt-input"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof Composer>>,
    "initial"
  > = {}
) {
  return <Composer {...props} initial="attachment" />
}
