"use client"

import { AuthorCard } from "@/components/sml/hover-card"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof AuthorCard>>,
    "initial"
  > = {}
) {
  return <AuthorCard {...props} />
}
