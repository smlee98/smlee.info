export type IntegrationsFlowProps = {
  tools: {
    id: string
    name: string
    scopes: string[]
    impact: string
    connected: boolean
  }[]
  onConnect: (id: string) => Promise<void>
  onDisconnect: (id: string) => Promise<void>
}
