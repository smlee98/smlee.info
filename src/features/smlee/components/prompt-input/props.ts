export type PromptInputProps = {
  text: string
  onChange: (value: string) => void
  files: File[]
  model: string
  onModel: (id: string) => void
  onFileAction: (file: File, action: string) => void
  onSend: () => void
  onStop: () => void
  busy: boolean
  suggestions?: string[]
  failedFiles?: File[]
  onSuggestion?: (value: string) => void
}
