export type BarChartProps = {
  items: { label: string; value: number | null }[]
  orientation: "horizontal" | "vertical"
  onPick: (index: number) => void
}
