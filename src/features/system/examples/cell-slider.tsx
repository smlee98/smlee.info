"use client"

import { useState } from "react"

import { PropertyTable } from "@/components/ui/table"
import { Slider } from "@/components/sml/slider"

export default function Example() {
  const [value, setValue] = useState([55])
  return (
    <PropertyTable
      subject="작업"
      property="완성도"
      rows={[
        {
          label: "가이드",
          control: (
            <div className="flex min-w-0 items-center gap-2">
              <Slider
                className="min-h-11"
                labels={["가이드 완성도"]}
                value={value}
                onValueChange={setValue}
              />
              <output className="w-11 shrink-0 text-right text-[13px] font-medium tabular-nums">
                {value[0]}%
              </output>
            </div>
          ),
        },
      ]}
    />
  )
}
