"use client"

import { useState } from "react"

import { NumberValue } from "@/components/ui/number-value"
import { Toggle } from "@/components/ui/toggle"

type ReactionProps = Omit<React.ComponentProps<typeof Toggle>, "children"> & {
  emoji: string
  count: number
}
export function EmojiReactionButton({
  emoji,
  count,
  pressed,
  defaultPressed = false,
  onPressedChange,
  ...props
}: ReactionProps) {
  const [local, setLocal] = useState(defaultPressed)
  const [touched, setTouched] = useState(false)
  const selected = pressed ?? local
  return (
    <Toggle
      size="sm"
      data-slot="emoji-reaction-button"
      pressed={selected}
      onPressedChange={(next) => {
        setTouched(true)
        setLocal(next)
        onPressedChange?.(next)
      }}
      className="gap-1.5 rounded-full px-2.5 text-xs tabular-nums data-[state=on]:bg-blue-500/10 data-[state=on]:text-blue-700 data-[state=on]:ring-1 data-[state=on]:ring-blue-500/25 dark:data-[state=on]:text-blue-300"
      {...props}
    >
      <span
        key={String(selected)}
        data-slot="lab-reaction-mark"
        data-animated={touched}
        data-on={selected}
        className="text-base"
      >
        {emoji}
      </span>
      <NumberValue value={count + Number(selected)} />
    </Toggle>
  )
}
