"use client"

import { Waiting } from "@/components/sml/loading"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Waiting>>, "initial"> = {}
) {
  return <Waiting {...props} initial="answer" />
}
