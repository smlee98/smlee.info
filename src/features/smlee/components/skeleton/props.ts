import type { ReactNode } from "react"

export type LoadingProps = {
  busy: boolean
  variant: "rows" | "spin" | "rays" | "reply"
  label: string
  children: ReactNode
}
