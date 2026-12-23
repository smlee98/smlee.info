"use client"

import { useState } from "react"

import { RichTextEditor } from "@/components/ui/rich-text-editor"

export default function Example() {
  const [value, setValue] = useState(
    "**안녕하세요**\n\n팀에 공유할 내용을 적어 보세요."
  )
  return <RichTextEditor value={value} onValueChange={setValue} />
}
