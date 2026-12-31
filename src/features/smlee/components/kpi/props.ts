export type KPIProps = {
  label: string
  value: number
  previous: number
  unit: string
  better: "up" | "down"
  period: string
}
