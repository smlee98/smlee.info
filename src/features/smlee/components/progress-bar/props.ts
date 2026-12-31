export type ProgressProps = {
  label: string
  value: number
  max: number
  variant?: "bar" | "ring"
  showLabel?: boolean
  showValue?: boolean
  paused?: boolean
  unit?: string
}
