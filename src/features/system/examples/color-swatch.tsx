"use client"

import { ColorSwatch } from "@/components/ui/color-picker"

export default function Example() {
  return (
    <div className="grid w-full max-w-56 grid-cols-2 gap-x-4 gap-y-3">
      {["#076CEA", "#FFFFFF"].map((base, index) =>
        [base, base + "99"].map((value, alpha) => (
          <div key={value} className="grid justify-items-center gap-1">
            <ColorSwatch
              value={value}
              className="mb-0.5 size-9"
              label={
                (alpha ? "반투명 " : "불투명 ") + (index ? "흰색" : "파랑")
              }
            />
            <span className="text-xs font-medium">
              {alpha ? "60%" : "100%"}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              {value}
            </span>
          </div>
        ))
      )}
    </div>
  )
}
