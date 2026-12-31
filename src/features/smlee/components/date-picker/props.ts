export type DatePickerProps = {
  start: Date
  end?: Date
  onChange: (start: Date, end?: Date) => void
  range?: boolean
  min?: Date
  max?: Date
  label: string
}
