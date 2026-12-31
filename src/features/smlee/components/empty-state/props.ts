export type EmptyStateProps = {
  reason: "first" | "filtered" | "cleared"
  title: string
  detail: string
  action: string
  onAction: () => void
  filterLabel?: string
}
