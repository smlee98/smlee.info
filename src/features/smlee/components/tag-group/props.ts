export type TagGroupProps = {
  tags: { id: string; label: string }[]
  onRemove?: (id: string) => void
  onReorder?: (ids: string[]) => void
  onAdd?: () => void
  label: string
  readOnly?: boolean
}
