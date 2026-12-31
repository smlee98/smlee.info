export type CitedAnswerFlowProps = {
  answer: string
  citations: { id: string; title: string; excerpt?: string; page?: number }[]
  onOpen: (id: string) => void
}
