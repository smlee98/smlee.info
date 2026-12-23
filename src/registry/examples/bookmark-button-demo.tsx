"use client"

import { useState } from "react"

import { BookmarkButton } from "@/registry/transformed/components/bookmark-button"

export default function BookmarkButtonDemo() {
  const [pressed, setPressed] = useState(false)

  return (
    <div className="flex flex-col items-center gap-3">
      <BookmarkButton pressed={pressed} onPressedChange={setPressed} />
      <span className="text-sm text-muted-foreground">
        {pressed ? "저장했어요" : "클릭해서 저장해 보세요"}
      </span>
    </div>
  )
}
