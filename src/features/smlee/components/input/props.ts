export type InputProps = {
  value: string
  onChange: (text: string) => void
  label: string
  multiline?: boolean
  prefix?: string
  maxLength?: number
  readOnly?: boolean
  copyable?: boolean
  error?: string
}
