import type { ReactNode } from "react"

export type PopoverProps = {
  open: boolean
  onOpen: (value: boolean) => void
  trigger: ReactNode
  content: ReactNode
  mode: "choice" | "preview"
  onSelect?: (id: string) => void
}
