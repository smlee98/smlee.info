export type ServiceStatusFlowProps = {
  services: {
    id: string
    title: string
    state: string
    events: { time: Date; message: string }[]
  }[]
  checkedAt: Date
  onRefresh: () => Promise<void>
}
