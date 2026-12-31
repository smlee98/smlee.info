export type ListBoxProps = {
  items: { id: string; label: string; disabled?: boolean }[]
  selected: string[]
  onChange: (ids: string[]) => void
  multiple?: boolean
  label: string
}
