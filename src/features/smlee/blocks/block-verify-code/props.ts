export type VerifyCodeFlowProps = {
  recipient: string
  length: number
  expiresAt: number
  onVerify: (code: string) => Promise<void>
  onResend: () => Promise<number>
}
