"use client"

import Flow, { type VisibilityProps } from "@/components/sml/profile-flow"

export type { ProfileVisibility } from "@/components/sml/profile-flow"
export default function Example(props: VisibilityProps = {}) {
  return <Flow {...props} entry="public-profile" />
}
