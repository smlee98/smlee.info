import type { ReactNode } from "react"

export type FieldProps = {
  [attribute: `data-${string}`]: string | boolean | number | undefined
  legend: ReactNode
  children: ReactNode
  help?: string
  error?: string
  disabled?: boolean
  required?: boolean
}
