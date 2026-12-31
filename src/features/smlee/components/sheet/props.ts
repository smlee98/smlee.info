import type { ReactNode } from "react"

export type SheetProps = {
  open: boolean
  edge: "bottom" | "right"
  height: number
  onHeight: (value: number) => void
  onClose: () => void
  children: ReactNode
}
