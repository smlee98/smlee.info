export type ToastProps = {
  id: string
  message: string
  onUndo?: () => Promise<void>
  onDismiss: () => void
  duration?: number
  variant?: "check" | "result"
}
