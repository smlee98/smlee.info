export type SignUpFlowProps = {
  terms: { id: string; label: string; required: boolean }[]
  onJoin: (email: string, password: string, accepted: string[]) => Promise<void>
  onRead: (id: string) => void
}
