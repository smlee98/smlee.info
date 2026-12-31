export type ReauthFlowProps = {
  actionName: string
  draftName: string
  onConfirm: (password: string) => Promise<void>
  onCancel: () => void
}
