export type DeleteWorkspaceFlowProps = {
  workspace: { id: string; name: string; members: number; documents: number }
  canDelete: boolean
  onDelete: (id: string, name: string) => Promise<void>
  onCancel: () => void
}
