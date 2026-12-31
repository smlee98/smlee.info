export type CheckboxProps = {
  checked: boolean
  mixed?: boolean
  onChange: (checked: boolean) => void
  label: string
  requirement?: "required" | "optional"
  disabled?: boolean
  completed?: boolean
  description?: string
}
