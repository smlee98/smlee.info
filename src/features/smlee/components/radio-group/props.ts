export type RadioGroupProps = {
  value: string
  options: { id: string; label: string; note?: string; disabled?: boolean }[]
  onChange: (id: string) => void
  label: string
  layout?: "default" | "trailing"
  hideLabel?: boolean
}
