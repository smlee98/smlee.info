export type SwitchProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => Promise<void>
  disabled?: boolean
  description?: string
}
