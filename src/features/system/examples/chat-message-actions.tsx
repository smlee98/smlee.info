"use client"

import { Answer } from "@/components/sml/chat-message"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof Answer>>, "initial"> = {}
) {
  return <Answer {...props} initial="actions" />
}
