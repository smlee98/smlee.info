export type FileSubmitFlowProps = {
  accept: string[]
  maxBytes: number
  onUpload: (
    file: File,
    signal: AbortSignal,
    progress: (percent: number) => void
  ) => Promise<string>
  onSubmit: (ids: string[]) => Promise<void>
}
