"use client"

import { useState } from "react"

import { Slider } from "@/components/ui/slider"

export default function Example() {
  const [value, setValue] = useState([55])
  return (
    <div className="w-full max-w-72 overflow-hidden rounded-2xl border border-border/70 bg-card">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="bg-muted/60 text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-[40%] px-3 py-2.5 font-medium">
              작업
            </th>
            <th scope="col" className="px-2 py-2.5 font-medium">
              완성도
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-border/70">
            <th scope="row" className="px-3 py-3 font-medium break-keep">
              가이드
            </th>
            <td className="h-14 px-2 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <Slider
                  labels={["완성도"]}
                  value={value}
                  onValueChange={setValue}
                />
                <output className="w-9 shrink-0 text-right tabular-nums">
                  {value[0]}%
                </output>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
