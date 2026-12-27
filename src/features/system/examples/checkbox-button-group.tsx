"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

export default function Example() {
  const items = ["월", "화", "수", "목", "금", "토", "일"]
  const [selected, setSelected] = useState<string[]>(["월"])
  return (
    <fieldset className="w-full max-w-72 min-w-0">
      <legend className="mb-2 text-sm font-medium">알림을 받을 요일</legend>
      <div className="grid grid-cols-7 gap-1">
        {items.map((item) => (
          <Checkbox
            key={item}
            asChild
            className="relative h-9 w-full min-w-0 rounded-xl text-[13px] font-medium text-foreground shadow-none data-[state=checked]:bg-[var(--ui-solid,var(--primary))] data-[state=checked]:font-semibold data-[state=checked]:text-[var(--ui-action-fg,var(--primary-foreground))] pointer-coarse:min-h-11"
            name="days"
            value={item}
            checked={selected.includes(item)}
            onCheckedChange={(checked) =>
              setSelected((prev) =>
                checked ? [...prev, item] : prev.filter((day) => day !== item)
              )
            }
          >
            <button type="button">{item}</button>
          </Checkbox>
        ))}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">
        <span>반복 요일 · </span>
        <output>
          {items.filter((day) => selected.includes(day)).join(" · ") ||
            "선택된 요일이 없어요."}
        </output>
      </div>
    </fieldset>
  )
}
