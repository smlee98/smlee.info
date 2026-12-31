export type DevicesFlowProps = {
  devices: { id: string; name: string; lastSeen: Date; current: boolean }[]
  onRevoke: (id: string) => Promise<void>
}
