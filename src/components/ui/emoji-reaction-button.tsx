"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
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
  className,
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
      className={cn(
        "gap-1.5 rounded-full px-2.5 text-xs tabular-nums data-[state=on]:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_10%,var(--card))] data-[state=on]:text-[var(--ui-secondary-fg,var(--foreground))] data-[state=on]:ring-1 data-[state=on]:ring-current/50 forced-colors:data-[state=on]:outline pointer-coarse:min-h-11",
        className
      )}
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
      <NumberValue
        className="min-w-[2.1ch] text-center"
        value={count + Number(selected)}
      />
    </Toggle>
  )
}
