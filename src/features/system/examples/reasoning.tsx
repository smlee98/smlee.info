"use client"

import { WorkLog } from "@/components/sml/agent-progress"

export default function Example(
  props: Omit<NonNullable<React.ComponentProps<typeof WorkLog>>, "initial"> = {}
) {
  return <WorkLog {...props} initial="summary" />
}
