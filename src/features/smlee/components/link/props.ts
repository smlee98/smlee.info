import type { ReactNode } from "react"

export type LinkProps = {
  href: string
  children: ReactNode
  newWindow?: boolean
  description?: string
}
