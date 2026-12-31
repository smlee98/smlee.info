export type AnswerComparisonFlowProps = {
  question: string
  answers: { id: string; sentences: string[] }[]
  selected: string[]
  onSelect: (ids: string[]) => void
  onConfirm: (ids: string[]) => void
}
