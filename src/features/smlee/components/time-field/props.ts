export type TimeFieldProps = {
  value: string
  onChange: (time: string) => void
  min: string
  max: string
  minuteStep?: number
  onReset?: () => void
  label: string
  hourCycle?: 12 | 24
}
