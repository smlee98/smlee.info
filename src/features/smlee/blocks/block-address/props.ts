export type AddressFlowProps = {
  onSearch: (query: string) => Promise<string[]>
  onConfirm: (base: string, detail: string) => void
  initial?: string
}
