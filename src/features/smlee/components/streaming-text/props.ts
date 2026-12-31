export type ResponseStatusProps = {
  text: string
  phase: "waiting" | "reading" | "paused" | "done" | "failed"
  onPause: () => void
  onReplay: () => void
}
