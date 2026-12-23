"use client"

import { EmojiReactionButton } from "@/components/ui/emoji-reaction-button"

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-1.5">
      <EmojiReactionButton emoji="❤️" count={11} defaultPressed />
      <EmojiReactionButton emoji="👏" count={4} />
      <EmojiReactionButton emoji="🔥" count={2} />
    </div>
  )
}
