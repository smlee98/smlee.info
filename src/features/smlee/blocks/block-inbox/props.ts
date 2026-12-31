export type InboxFlowProps = {
  items: { id: string; category: string; subject: string; unread: boolean }[]
  onRead: (ids: string[], read: boolean) => Promise<void>
  onOpen: (id: string) => void
}
