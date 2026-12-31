export type ChecklistFlowProps = {
  tasks: { id: string; title: string; done: boolean }[]
  onToggle: (id: string, done: boolean) => Promise<void>
  onOpen: (id: string) => void
}
