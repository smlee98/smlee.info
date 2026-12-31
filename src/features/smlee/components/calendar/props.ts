export type CalendarProps = {
  month: Date
  onMonthChange: (month: Date) => void
  start?: Date
  end?: Date
  range?: boolean
  onSelect: (start: Date, end?: Date) => void
  disabled?: (date: Date) => boolean
  label: string
  disabledReason?: (date: Date) => string
}
