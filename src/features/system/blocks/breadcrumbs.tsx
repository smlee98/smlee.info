"use client"

import Flow from "@/components/sml/explorer-flow"
import type { FolderName } from "@/components/sml/explorer-flow"

export default function Example(
  props: { onNavigate?: (folder: FolderName) => void } = {}
) {
  return <Flow {...props} entry="breadcrumbs" />
}
