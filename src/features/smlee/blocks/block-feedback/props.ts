export type FeedbackFlowProps = {
  subject: string
  onSubmit: (score: number, comment: string) => Promise<void>
  maxLength: number
}
