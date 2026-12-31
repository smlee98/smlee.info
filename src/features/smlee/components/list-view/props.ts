export type ListViewProps = {
  items: { id: string; name: string; role: string }[]
  selected: string[]
  onSelect: (ids: string[]) => void
  query: string
  onQuery: (value: string) => void
  multiple?: boolean
}
