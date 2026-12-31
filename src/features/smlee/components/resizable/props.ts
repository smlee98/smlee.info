import type { ReactNode } from "react"

export type ResizableProps = {
  ratio: number
  minFirst: number
  minSecond: number
  onResize: (ratio: number) => void
  axis: "x" | "y"
  children: ReactNode
}
