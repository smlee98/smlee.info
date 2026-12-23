"use client"

import { TrendChip } from "@/components/ui/number-value"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {[0.154, -0.021, 0].map((v) => (
        <TrendChip key={v} value={v} />
      ))}
    </div>
  )
}
