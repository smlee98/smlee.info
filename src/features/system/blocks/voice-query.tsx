"use client"

import Flow from "@/components/sml/composer-flow"

export default function Example(
  props: { onSend?: (question: string) => void | Promise<void> } = {}
) {
  return <Flow {...props} entry="voice-query" />
}
