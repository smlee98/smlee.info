export type InterestsFlowProps = {
  topics: { id: string; name: string; group: string }[]
  selected: string[]
  onNext: (ids: string[]) => Promise<void>
  onSkip: () => void
}
