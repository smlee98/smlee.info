export type TrendChartProps = {
  series: { label: string; values: (number | null)[] }[]
  labels: string[]
  mode: "line" | "area" | "stack" | "mixed"
  onInspect: (index: number) => void
}
