"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ActionBar } from "@/components/ui/display"

export default function Example() {
  const [items, setItems] = useState(["메모", "회의록"])
  const [selected, setSelected] = useState<string[]>([])
  return (
    <div className="grid w-full max-w-64 gap-2">
      {items.map((item) => (
        <label
          key={item}
          className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-popover px-3 text-sm transition-colors has-[[data-state=checked]]:bg-muted"
        >
          <Checkbox
            checked={selected.includes(item)}
            onCheckedChange={(checked) =>
              setSelected(
                checked
                  ? [...selected, item]
                  : selected.filter((i) => i !== item)
              )
            }
          />
          {item}
        </label>
      ))}
      <ActionBar count={selected.length} onClear={() => setSelected([])}>
        <Button
          size="xs"
          onClick={() => {
            setItems(items.filter((item) => !selected.includes(item)))
            setSelected([])
          }}
        >
          보관
        </Button>
      </ActionBar>
      {!items.length && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setItems(["메모", "회의록"])}
        >
          예시 다시 시작
        </Button>
      )}
    </div>
  )
}
