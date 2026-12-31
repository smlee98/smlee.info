export type TableProps = {
  rows: { id: string; date: string; amount: number }[]
  sort: "date" | "amount"
  selected: string[]
  onSort: (key: string) => void
  onSelect: (ids: string[]) => void
  period: string
  onPeriod: (period: string) => void
  selectable?: boolean
}
