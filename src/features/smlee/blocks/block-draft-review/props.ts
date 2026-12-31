export type DraftReviewFlowProps = {
  text: string
  revision: string
  changes: {
    id: string
    start: number
    end: number
    replacement: string
    revision: string
  }[]
  onReview: (id: string, accept: boolean) => void
  onUndo: () => void
}
