export type DataGridProps = {
  nameLabel?: string
  label?: string
  rows: { id: string; name: string; status: string }[]
  selected: string[]
  onSelect: (ids: string[]) => void
  onCommit: (id: string, field: string, value: string) => void
  onSort: (field: string) => void
  editable?: string[]
}
