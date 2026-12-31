import type { ReactNode } from "react"

export type ButtonProps = {
  label: string
  onPress: () => void | Promise<void>
  disabled?: boolean
  icon?: ReactNode
  options?: { label: string; onSelect: () => void }[]
  error?: string
}
