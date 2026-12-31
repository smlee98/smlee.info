export type InputOTPProps = {
  value: string
  length: number
  onChange: (code: string) => void
  onComplete: (code: string) => void
  error?: string
  disabled?: boolean
}
