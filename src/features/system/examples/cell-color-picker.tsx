"use client"

import { useState } from "react"

import { blue, ColorPicker } from "@/components/ui/color-picker"

export default function Example() {
  const [value, setValue] = useState(blue)
  return (
    <div className="w-full max-w-72 overflow-hidden rounded-2xl border border-border/70 bg-card">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="bg-muted/60 text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-[40%] px-3 py-2.5 font-medium">
              팀
            </th>
            <th scope="col" className="px-2 py-2.5 font-medium">
              레이블 색상
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-border/70">
            <th scope="row" className="px-3 py-3 font-medium break-keep">
              디자인
            </th>
            <td className="h-14 px-2 py-2">
              <ColorPicker value={value} onValueChange={setValue} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
