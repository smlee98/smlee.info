export type MembersFlowProps = {
  members: { id: string; name: string; role: string; locked: boolean }[]
  roles: string[]
  onUpdate: (ids: string[], role: string) => Promise<string[]>
}
