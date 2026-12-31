import type { ReactNode } from "react"

export type BottomTabProps = {
  items: { id: string; label: string; icon: ReactNode; count?: number }[]
  active: string
  onNavigate: (id: string) => void
  label: string
}
