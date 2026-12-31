import type { ReactNode } from "react"

export type CarouselProps = {
  slides: { id: string; title: string; content: ReactNode }[]
  index: number
  onChange: (index: number) => void
  thumbnails?: boolean
}
