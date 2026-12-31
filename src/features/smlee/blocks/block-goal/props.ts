export type GoalFlowProps = {
  actual: number
  target: number
  onSave: (target: number) => Promise<void>
}
