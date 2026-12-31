export type SignInFlowProps = {
  destination: string
  onSignIn: (email: string, password: string) => Promise<void>
  onReset: (email: string) => Promise<void>
  onReplace: (password: string, confirmation: string) => Promise<void>
}
