export type InvoicesFlowProps = {
  invoices: {
    id: string
    date: Date
    total: number
    status: string
    receipt?: string
  }[]
  onPeriod: (start: Date, end: Date) => void
  onReceipt: (id: string) => Promise<void>
}
