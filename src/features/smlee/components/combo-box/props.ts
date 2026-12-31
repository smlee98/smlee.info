export type ComboBoxProps = {
  query: string
  onQueryChange: (text: string) => void
  options: string[]
  values: string[]
  onChange: (values: string[]) => void
  allowCreate?: boolean
  multiple?: boolean
  label: string
  pending?: boolean
}
