export type AlertProps = {
  tone: "info" | "warning" | "error"
  title: string
  detail: string
  onRetry?: () => Promise<void>
}
