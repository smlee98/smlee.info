export type ColorPickerProps = {
  value: string
  onChange: (hex: string) => void
  swatches?: string[]
  alpha?: boolean
  label: string
}
