export type RadarChartProps = {
  axes: string[]
  series: { name: string; scores: number[] }[]
  max: number
  onInspect: (axis: number) => void
}
