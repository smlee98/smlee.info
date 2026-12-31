export type ExecutionFlowProps = {
  request: { id: string; title: string; preview: string; scopes: string[] }
  history: { id: string; summary: string; retryable: boolean }[]
  onStatus: (id: string) => Promise<string>
  onApprove: (id: string, scope: string) => Promise<void>
  onSkip: (id: string) => void
}
