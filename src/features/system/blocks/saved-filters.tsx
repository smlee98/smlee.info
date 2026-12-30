"use client"

import Flow, { type Condition } from "@/components/sml/filter-flow"

export { matchingTasks, type Condition } from "@/components/sml/filter-flow"
export default function Example({
  onApply,
}: { onApply?: (selection: readonly Condition[]) => void } = {}) {
  return <Flow entry="saved-filters" onPreset={onApply} />
}
