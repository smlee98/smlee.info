export type RatingProps = {
  value: number
  max?: number
  onChange: (value: number) => void
  labels?: string[]
  readOnly?: boolean
  label: string
  count?: number
}
