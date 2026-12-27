"use client"

import { useState } from "react"

import { EmojiPicker } from "@/components/ui/emoji-picker"

export default function Example() {
  const [emoji, setEmoji] = useState("")
  return (
    <div className="flex flex-col items-center gap-3">
      <p
        role="status"
        className="rounded-2xl rounded-es-md bg-muted px-4 py-2.5 text-sm"
      >
        잘했어요! <span>{emoji}</span>
      </p>
      <EmojiPicker value={emoji} onValueChange={setEmoji} />
    </div>
  )
}
