export type AppearanceFlowProps = {
  theme: "light" | "dark" | "system"
  accent: string
  palette: string[]
  onApply: (theme: string, accent: string) => void
  onReset: () => void
}
