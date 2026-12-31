export type CreateWorkspaceFlowProps = {
  onCheck: (slug: string) => Promise<boolean>
  onCreate: (name: string, slug: string) => Promise<string>
  onInvite: (
    id: string,
    guests: { email: string; role: string }[]
  ) => Promise<string[]>
}
