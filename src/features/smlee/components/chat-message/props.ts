import type { ReactNode } from "react"

export type ChatMessageProps = {
  id: string
  role: "user" | "assistant"
  body: string
  sources?: { title: string; excerpt: string }[]
  toolStatus?: string
  onAction: (id: string, action: string) => void
  rating?: "up" | "down"
  toolResult?: ReactNode
}
