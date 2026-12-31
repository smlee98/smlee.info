export type FunnelFlowProps = {
  series: { device: string; steps: { name: string; count: number }[] }[]
  onDevice: (device: string) => void
  onStep: (name: string) => void
}
