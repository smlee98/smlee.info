export type DropZoneProps = {
  files: File[]
  accept: string[]
  maxBytes: number
  onAdd: (files: File[]) => void
  onRemove: (file: File) => void
  multiple?: boolean
}
