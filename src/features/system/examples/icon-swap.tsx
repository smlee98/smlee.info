"use client"

import { IconState } from "@/components/sml/chevrons-up-down-icon"

export default function Example({
  icon,
  update,
}: { icon?: string; update?: (key: string, value: string) => void } = {}) {
  return (
    <IconState
      initial="mode"
      icon={update ? icon : undefined}
      onIconChange={update ? (value) => update("icon", value) : undefined}
    />
  )
}
