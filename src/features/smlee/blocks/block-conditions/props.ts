export type ConditionsFlowProps = {
  fields: { id: string; label: string; units: string[]; operators: string[] }[]
  saved: {
    name: string
    rules: { field: string; operator: string; value: string; unit: string }[]
    match: string
  }[]
  onApply: (
    rules: { field: string; operator: string; value: string; unit: string }[],
    match: string
  ) => void
  onSave: (
    name: string,
    rules: { field: string; operator: string; value: string; unit: string }[],
    match: string
  ) => Promise<void>
  onDelete: (name: string) => Promise<void>
}
