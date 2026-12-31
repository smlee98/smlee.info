"use client"

import { useState } from "react"

import { RichTextEditor } from "@/features/smlee/components/rich-text-editor"

export default function Example() {
  const [text, setText] = useState(
    "봄 정원 음악회\n4월 23일 저녁 7시에 만나요."
  )
  return (
    <div className="smlee-rich-text-editor-notice">
      <RichTextEditor label="공연 안내" value={text} onChange={setText} />
    </div>
  )
}
