"use client"

import Flow, { type InviteProps } from "@/components/sml/workspace-flow"

export default function Example(props: InviteProps = {}) {
  return <Flow {...props} entry="invite-team" />
}
