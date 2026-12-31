import type { ReactNode } from "react"

export type ShareChartProps = {
  items: { label: string; value: number; target?: number }[]
  mode: "share" | "targets"
  selectedIndex?: number
  summary?: (index: number, percent: number) => ReactNode
  legend?: (index: number, percent: number) => ReactNode
  onSelect: (index: number) => void
}
