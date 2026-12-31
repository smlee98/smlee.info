export type AcquisitionFlowProps = {
  sources: { id: string; name: string; visits: number }[]
  period: string
  onSelect: (id: string) => void
  onPeriod: (period: string) => void
}
