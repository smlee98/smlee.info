export type MarkdownProps = {
  source: string
  summary?: string
  onCopy?: (text: string) => void
  onOpenSummary?: () => void
}
