import type { ReactNode } from "react"

export type DialogProps = {
  open: boolean
  title: string
  children: ReactNode
  destructive?: boolean
  onConfirm: () => Promise<void>
  onClose: () => void
}
