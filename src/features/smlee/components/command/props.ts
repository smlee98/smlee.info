export type CommandProps = {
  items: { id: string; label: string; shortcut?: string; disabled?: boolean }[]
  onRun: (id: string) => void
  open: boolean
  onClose: () => void
  query: string
  onQueryChange: (text: string) => void
  label: string
  recentIds?: string[]
}
