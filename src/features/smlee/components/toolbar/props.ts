export type ToolbarProps = {
  items: { id: string; label: string; active?: boolean }[]
  onAction: (id: string) => void
  count?: number
  onClear?: () => void
}
