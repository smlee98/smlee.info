import type { ReactNode } from "react"

export type TabsProps = {
  items: { id: string; label: string; content: ReactNode }[]
  active: string
  onChange: (id: string) => void
  vertical?: boolean
  label: string
}
