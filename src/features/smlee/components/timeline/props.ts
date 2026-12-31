export type TimelineProps = {
  events: { id: string; date: string; title: string; detail: string }[]
  expanded: string[]
  onToggle: (id: string) => void
}
