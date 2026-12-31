export type SliderProps = {
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  onCommit?: (value: number) => void
  format?: (value: number) => string
  label: string
}
