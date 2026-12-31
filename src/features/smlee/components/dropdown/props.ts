export type MenuProps = {
  items: { id: string; label: string; checked?: boolean }[]
  onChoose: (id: string) => void
  anchor?: { x: number; y: number }
  label: string
  disabledIds?: string[]
}
