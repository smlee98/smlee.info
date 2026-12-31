export type SearchFieldProps = {
  value: string
  onChange: (query: string) => void
  onSearch: (query: string) => void
  label: string
  count?: number
  pending?: boolean
  submitOnly?: boolean
}
