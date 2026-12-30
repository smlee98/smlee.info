"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import { EmojiPicker } from "@/components/ui/emoji-picker"
import { EmojiReactionButton } from "@/components/ui/emoji-reaction-button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/sml/button"

const choices = ["❤️", "👏", "🔥", "🎉", "👍", "✨"]
export function ReactionExample() {
  const [selected, setSelected] = useState(["❤️"])
  const [open, setOpen] = useState(false)
  function choose(emoji: string) {
    setSelected((prev) =>
      prev.includes(emoji) ? prev.filter((v) => v !== emoji) : [...prev, emoji]
    )
    setOpen(false)
  }
  return (
    <div className="grid max-w-64 gap-2">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-muted">
          민
        </span>
        <div>
          <span className="text-[13px] text-muted-foreground">민지</span>
          <p className="text-base font-medium">첫 버전을 공개했어요!</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {choices.map((emoji, index) =>
          index < 3 || selected.includes(emoji) ? (
            <EmojiReactionButton
              key={emoji}
              emoji={emoji}
              count={[11, 9, 2][index] ?? 0}
              pressed={selected.includes(emoji)}
              onPressedChange={() => choose(emoji)}
              className="min-h-11 text-[14px]"
            />
          ) : null
        )}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon-lg" aria-label="반응 추가">
              <Plus />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            aria-label="반응 고르기"
            className="w-auto flex-row flex-wrap gap-0 rounded-2xl p-1"
          >
            {choices.map((emoji) => (
              <Button
                key={emoji}
                variant="ghost"
                size="icon-lg"
                className="text-xl aria-pressed:bg-muted"
                aria-pressed={selected.includes(emoji)}
                onClick={() => choose(emoji)}
              >
                {emoji}
              </Button>
            ))}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
export function PickerExample() {
  const [emoji, setEmoji] = useState("")
  return (
    <div className="grid justify-items-start gap-2">
      <p role="status" className="text-lg font-medium">
        잘했어요! <span className="text-2xl">{emoji}</span>
      </p>
      <div className="flex items-center gap-2">
        <EmojiPicker value={emoji} onValueChange={setEmoji} />
        {emoji && (
          <Button variant="ghost" onClick={() => setEmoji("")}>
            반응 지우기
          </Button>
        )}
      </div>
    </div>
  )
}
