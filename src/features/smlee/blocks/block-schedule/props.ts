export type ScheduleFlowProps = {
  events: { id: string; title: string; start: Date; end: Date; done: boolean }[]
  date: Date
  onDate: (day: Date) => void
  onAdd: (title: string, start: Date, end: Date) => Promise<void>
  onDone: (id: string, done: boolean) => void
}
