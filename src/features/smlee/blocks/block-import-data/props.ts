export type ImportDataFlowProps = {
  columns: { id: string; title: string; required: boolean }[]
  onRead: (file: File) => Promise<string[][]>
  onImport: (records: Record<string, string>[]) => Promise<void>
}
