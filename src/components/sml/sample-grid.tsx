import type { ReactNode } from "react"

export type SampleOptions = {
  sample?: string
  renderLink?: (id: string) => ReactNode
}

export function SampleGrid({
  cards,
  sample,
  renderLink,
  className,
  "data-slot": slot,
}: SampleOptions & {
  cards: Record<string, ReactNode>
  className: string
  "data-slot"?: string
}) {
  if (sample) return cards[sample] ?? null
  return (
    <div className={className} data-slot={slot}>
      {Object.entries(cards).map(([id, card]) => (
        <div key={id} className="grid min-w-0 grid-rows-[1fr_auto] gap-1">
          {card}
          {renderLink?.(id)}
        </div>
      ))}
    </div>
  )
}
