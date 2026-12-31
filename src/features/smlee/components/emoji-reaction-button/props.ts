export type ReactionProps = {
  reactions: { emoji: string; count: number; mine: boolean }[]
  onToggle: (emoji: string) => void
  onSearch?: (query: string) => void
}
