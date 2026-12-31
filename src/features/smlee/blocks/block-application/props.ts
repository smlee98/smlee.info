export type ApplicationFlowProps = {
  steps: { id: string; title: string; fields: string[] }[]
  onValidate: (
    step: string,
    values: Record<string, string>,
    files: File[]
  ) => Promise<Record<string, string>>
  onSubmit: (values: Record<string, string>, files: File[]) => Promise<void>
}
