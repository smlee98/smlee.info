export type StepperProps = {
  steps: { id: string; label: string; valid: boolean }[]
  current: string
  pending?: boolean
  vertical?: boolean
} & (
  | { readOnly: true; onChange?: never; onFinish?: never }
  | { readOnly?: false; onChange: (id: string) => void; onFinish: () => void }
)
