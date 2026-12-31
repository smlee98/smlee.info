export type NotificationsFlowProps = {
  channels: { id: string; title: string }[]
  preferences: Record<string, boolean>
  onSave: (values: Record<string, boolean>) => Promise<void>
}
