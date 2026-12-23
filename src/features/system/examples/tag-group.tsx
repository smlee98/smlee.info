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
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">프로젝트 태그</p>
      <TagGroup
        items={items}
        onRemove={(value) =>
          setItems((prior) => prior.filter((item) => item.value !== value))
        }
      />
      <Button variant="ghost" size="xs" onClick={() => setItems(initial)}>
        복원
      </Button>
    </div>
  )
}
