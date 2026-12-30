"use client"

import Flow from "@/components/sml/studio-flow"
import type { Workspace } from "@/components/sml/studio-flow"

export type { Workspace } from "@/components/sml/studio-flow"
export default function Example(
  props: {
    workspaces?: Workspace[]
    onSwitch?: (workspace: Workspace) => void
  } = {}
) {
  return <Flow {...props} entry="workspace-switcher" />
}
