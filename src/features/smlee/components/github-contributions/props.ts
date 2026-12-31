export type ContributionMapProps = {
  days: { date: string; count: number | null }[]
  end: string
  onDay: (date: string) => void
  month?: string
  onMonth?: (month: string) => void
}
