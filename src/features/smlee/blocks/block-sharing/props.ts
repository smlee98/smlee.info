export type SharingFlowProps = {
  resource: string
  people: { id: string; name: string; role: string }[]
  link: string
  onGrant: (id: string, role: string) => Promise<void>
  onCopy: (link: string) => Promise<void>
}
