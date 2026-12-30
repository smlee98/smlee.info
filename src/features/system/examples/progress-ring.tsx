"use client"

import { FileProgress } from "@/components/sml/progress-bar"

export default function Example({
  percent = "72",
  size = "88",
  color,
  update,
}: {
  percent?: string
  size?: string
  color?: string
  update?: (key: string, value: string) => void
} = {}) {
  return (
    <FileProgress
      initial="ring"
      percent={Number(percent)}
      size={Number(size)}
      color={color}
      onEdit={
        update
          ? (next) =>
              update("percent", String(next.indeterminate ? 0 : next.start))
          : undefined
      }
    />
  )
}
