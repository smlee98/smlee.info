"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { TagGroup } from "@/components/ui/tag-group"

const initial = [
  { value: "design", label: "디자인" },
  { value: "docs", label: "문서" },
  { value: "web", label: "웹" },
]
export default function Example() {
  const [items, setItems] = useState(initial)
  const intact = items.length === initial.length
  return (
    <div className="grid w-full max-w-64 gap-2">
      <p className="text-sm font-medium">프로젝트 태그</p>
      <TagGroup
        items={items}
        onRemove={(value) =>
          setItems((prior) => prior.filter((item) => item.value !== value))
        }
      />
      <Button
        variant="ghost"
        size="xs"
        className="justify-self-center"
        aria-disabled={intact}
        onClick={() => {
          if (!intact) setItems(initial)
        }}
      >
        복원
      </Button>
    </div>
  )
}
