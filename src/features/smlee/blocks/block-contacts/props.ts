export type ContactsFlowProps = {
  addresses: { id: string; email: string; verified: boolean }[]
  primaryId: string
  onSend: (email: string) => Promise<void>
  onVerify: (email: string, code: string) => Promise<string>
  onPrimary: (id: string) => Promise<void>
  onRemove: (id: string) => Promise<void>
}
