import type { ReactNode } from "react"

export type ToggleProps = {
  label: string
  pressed: boolean
  onChange: (pressed: boolean) => void
  disabled?: boolean
  icon?: ReactNode
}
