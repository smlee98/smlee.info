export type AgentProgressProps = {
  steps: { id: string; title: string; status: string; summary?: string }[]
  onStop: () => void
  onRetry: (id: string) => void
  onReview: () => void
  phase: "running" | "stopped" | "review" | "done"
}
