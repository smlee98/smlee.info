"use client"

import { ColorSwatch } from "@/components/ui/color-picker"

export default function Example() {
  return (
    <div className="flex items-center gap-8 text-sm">
      <div className="grid justify-items-center gap-2 text-xs text-muted-foreground">
        <ColorSwatch value="#076cea" label="불투명 파랑" />
        <span>불투명</span>
      </div>
      <div className="grid justify-items-center gap-2 text-xs text-muted-foreground">
        <ColorSwatch value="#076cea99" label="반투명 파랑" />
        <span>#076CEA99</span>
      </div>
    </div>
  )
}
