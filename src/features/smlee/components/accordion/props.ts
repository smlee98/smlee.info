import type { ReactNode } from "react"

export type AccordionProps = {
  items: { id: string; title: string; content: ReactNode }[]
  open: string[]
  onChange: (ids: string[]) => void
  multiple?: boolean
}
