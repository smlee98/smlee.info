export type FileTreeProps = {
  nodes: { id: string; parent: string | null; name: string }[]
  expanded: string[]
  selected?: string
  onExpand: (ids: string[]) => void
  onSelect: (id: string) => void
  mode?: "open" | "choose"
}
