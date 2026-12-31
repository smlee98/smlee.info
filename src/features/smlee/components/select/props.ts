export type SelectProps = {
  value: string
  options: { id: string; label: string; disabled?: boolean }[]
  onChange: (id: string) => void
  label: string
  native?: boolean
  inline?: boolean
  confirm?: boolean
}
