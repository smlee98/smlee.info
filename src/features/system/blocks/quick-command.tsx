"use client"

import Flow from "@/components/sml/studio-flow"

export default function Example(
  props: {
    onRun?: (value: "overview" | "project" | "draft" | "team") => void
  } = {}
) {
  return <Flow {...props} entry="quick-command" />
}
