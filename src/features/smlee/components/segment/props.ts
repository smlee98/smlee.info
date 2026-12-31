export type SegmentProps = {
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
  label: string
  equalWidth?: boolean
}
