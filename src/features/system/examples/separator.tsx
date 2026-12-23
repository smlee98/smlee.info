"use client"

import { Separator } from "@/components/ui/separator"

export default function Example() {
  return (
    <div className="w-full max-w-56 text-sm tabular-nums">
      <div className="flex h-5 items-center gap-2 text-muted-foreground">
        보관함 <Separator orientation="vertical" /> 월간 이용권
        <span className="ms-auto">9,900원</span>
      </div>
      <Separator decorative={false} className="my-3.5" />
      <div className="flex justify-between font-semibold">
        합계<span>9,900원</span>
      </div>
    </div>
  )
}
