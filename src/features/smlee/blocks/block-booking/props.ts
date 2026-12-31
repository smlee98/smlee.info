export type BookingFlowProps = {
  loadSlots: (
    date: Date,
    signal: AbortSignal
  ) => Promise<
    { id: string; start: Date; available: boolean; reason?: string }[]
  >
  closedWeekdays?: readonly number[]
  timeZone: string
  onBook: (id: string) => Promise<boolean>
}
