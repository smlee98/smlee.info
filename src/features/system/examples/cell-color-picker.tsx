"use client"

import { useState } from "react"

import { blue, ColorPicker } from "@/components/ui/color-picker"
import { PropertyTable } from "@/components/ui/table"

export default function Example() {
  const [colors, setColors] = useState([blue, { h: 262, s: 68, v: 83, a: 1 }])
  return (
    <PropertyTable
      subject="팀"
      property="레이블 색상"
      rows={["디자인", "개발"].map((label, i) => ({
        label,
        control: (
          <ColorPicker
            label={label + " 레이블 색상"}
            value={colors[i]}
            onValueChange={(next) =>
              setColors((prev) =>
                prev.map((color, row) => (row === i ? next : color))
              )
            }
          />
        ),
      }))}
    />
  )
}
