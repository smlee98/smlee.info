"use client"

import Flow from "@/components/sml/execution-flow"
import type { Lookup } from "@/components/sml/execution-flow"

export { OperationSummary } from "@/components/sml/execution-flow"
export default function Example(props: { lookup?: Lookup } = {}) {
  return <Flow {...props} entry="tool-history" />
}
