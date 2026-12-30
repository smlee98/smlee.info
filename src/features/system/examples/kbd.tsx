"use client"

import { TypeSample } from "@/components/sml/typography"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof TypeSample>>,
    "initial"
  > = {}
) {
  return <TypeSample {...props} initial="keys" />
}
