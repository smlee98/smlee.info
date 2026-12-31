export type RichTextEditorProps = {
  value: string
  onChange: (markdown: string) => void
  readOnly?: boolean
  onSave?: (markdown: string) => Promise<void>
  label: string
}
