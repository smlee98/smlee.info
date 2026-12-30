"use client"

import { ConversationWorkspace } from "@/components/sml/conversation-workspace"

export default function Example(
  props: Omit<
    NonNullable<React.ComponentProps<typeof ConversationWorkspace>>,
    "initial"
  > = {}
) {
  return <ConversationWorkspace {...props} initial="chat" />
}
