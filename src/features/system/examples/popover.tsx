"use client"

import { AuthorCard } from "@/components/sml/hover-card"

export default function Example({
  side = "bottom",
  align = "center",
  ...props
}: Omit<NonNullable<React.ComponentProps<typeof AuthorCard>>, "initial"> = {}) {
  return <AuthorCard {...props} side={side} align={align} initial="actions" />
}
