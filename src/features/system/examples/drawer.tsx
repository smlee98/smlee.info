"use client"

import { PlaceSheet } from "@/components/sml/sheet"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof PlaceSheet>>,
    "initial"
  > = {}
) {
  return <PlaceSheet {...props} initial="right" />
}
