"use client"

import { DocumentMenu } from "@/components/sml/dropdown"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof DocumentMenu>>,
    "initial"
  > = {}
) {
  return <DocumentMenu {...props} initial="pointer" />
}
