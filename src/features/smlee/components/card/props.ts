export type CardProps = {
  title: string
  excerpt: string
  saved: boolean
  onOpen: () => void
  onSave: (saved: boolean) => void
  selected?: boolean
  onOffline?: () => void
  textSize?: number
  onTextSize?: (size: number) => void
  onSelect?: () => void
}
