import type { ReactNode } from "react"

export type TooltipProps = {
  label: string
  shortcut?: string
  side?: "top" | "bottom"
  children: ReactNode
}
