export type ComposerFlowProps = {
  models: { id: string; name: string; formats: string[] }[]
  onTranscribe: (audio: Blob) => Promise<string>
  onSend: (model: string, prompt: string, files: File[]) => Promise<void>
}
