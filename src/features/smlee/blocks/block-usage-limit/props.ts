export type UsageLimitFlowProps = {
  unit: string
  used: number
  limit: number
  threshold: number
  enabled: boolean
  onSave: (threshold: number, enabled: boolean) => Promise<void>
}
