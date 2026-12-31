export type PlansFlowProps = {
  plans: {
    id: string
    name: string
    monthly: number
    annual: number
    benefits: string[]
  }[]
  currentId: string
  onQuote: (
    id: string,
    annual: boolean
  ) => Promise<{ total: number; effective: Date }>
  onChange: (id: string, annual: boolean) => Promise<void>
}
