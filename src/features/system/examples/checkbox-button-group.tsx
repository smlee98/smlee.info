"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

export default function Example() {
  const items = ["월", "수", "금"]
  const [selected, setSelected] = useState<string[]>(["월"])
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">알림을 받을 요일</legend>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <label
            key={item}
            className="flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs has-[[data-state=checked]]:bg-accent"
          >
            <Checkbox
              name="days"
              value={item}
              checked={selected.includes(item)}
              onCheckedChange={(checked) =>
                setSelected((prev) =>
                  checked ? [...prev, item] : prev.filter((day) => day !== item)
                )
              }
            />
            {item}
          </label>
        ))}
      </div>
      <output className="mt-2 block text-xs text-muted-foreground">
        {items.filter((day) => selected.includes(day)).join(" · ") ||
          "선택된 요일이 없어요."}
      </output>
    </fieldset>
  )
}
