"use client"

import * as React from "react"
import { Check, SmilePlus } from "lucide-react"
import { Toggle as TogglePrimitive } from "radix-ui"

import { Button } from "./button"
import { SearchEmpty } from "./empty-state"
import { Input } from "./input"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import styles from "./reactions.module.css"
import { cn } from "./utils"

type Reaction = { emoji: string; name: string; count: number; mine: boolean }

function EmojiReactionButton({
  className,
  reaction,
  ...props
}: Omit<
  React.ComponentProps<typeof TogglePrimitive.Root>,
  "pressed" | "children"
> & {
  reaction: Reaction
}) {
  const { emoji, count, name, mine } = reaction
  const [last, setLast] = React.useState(count)
  const [direction, setDirection] = React.useState("none")
  if (last !== count) {
    setDirection(count > last ? "up" : "down")
    setLast(count)
  }
  return (
    <TogglePrimitive.Root
      data-slot="emoji-reaction-button"
      className={cn(styles.reaction, className)}
      aria-label={name + " " + count + "명"}
      pressed={mine}
      {...props}
    >
      <span aria-hidden className={styles.emoji}>
        {emoji}
      </span>
      <span
        aria-hidden
        className={styles.count}
        data-direction={direction}
        key={count}
      >
        {count}
      </span>
    </TogglePrimitive.Root>
  )
}

const choices = [
  ["👏", "박수"],
  ["❤️", "하트"],
  ["👍", "좋아요"],
  ["🎉", "축하"],
  ["😊", "미소"],
  ["🔥", "불꽃"],
  ["🙌", "만세"],
  ["💯", "백점"],
] as const

function ReactionBar({
  reactions,
  onChange,
  add = false,
}: {
  reactions: Reaction[]
  onChange: (next: Reaction[]) => void
  add?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const trigger = React.useRef<HTMLButtonElement>(null)
  const group = React.useRef<HTMLDivElement>(null)
  const matches = choices.filter(
    ([emoji, name]) =>
      name.includes(query.trim()) || emoji.includes(query.trim())
  )

  function toggle(emoji: string, name: string) {
    const found = reactions.find((item) => item.emoji === emoji)
    const updated = found
      ? reactions
          .map((item) =>
            item === found
              ? {
                  ...item,
                  mine: !item.mine,
                  count: item.count + (item.mine ? -1 : 1),
                }
              : item
          )
          .filter((item) => item.count > 0)
      : [...reactions, { emoji, name, count: 1, mine: true }]
    if (found?.mine && found.count === 1) {
      const index = reactions.indexOf(found)
      const buttons = group.current?.querySelectorAll<HTMLButtonElement>(
        '[data-slot="emoji-reaction-button"]'
      )
      const target =
        trigger.current ??
        buttons?.[index + 1] ??
        buttons?.[index - 1] ??
        group.current
      target?.focus()
    }
    onChange(updated)
    setOpen(false)
    setQuery("")
  }

  return (
    <div
      ref={group}
      className={styles.bar}
      role="group"
      aria-label="반응"
      tabIndex={-1}
    >
      {reactions.map((item) => (
        <EmojiReactionButton
          key={item.emoji}
          reaction={item}
          onPressedChange={() => toggle(item.emoji, item.name)}
        />
      ))}
      {add && (
        <Popover
          open={open}
          onOpenChange={(value) => {
            setOpen(value)
            setQuery("")
          }}
        >
          <PopoverTrigger asChild>
            <Button
              ref={trigger}
              type="button"
              variant="weak"
              color="dark"
              size="sm"
              className={styles.add}
              aria-label="반응 추가"
            >
              <SmilePlus aria-hidden />
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label="반응 추가">
            <Input
              aria-label="이모지 검색"
              placeholder="이모지 검색"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className={styles.choices}>
              {matches.map(([emoji, name]) => {
                const selected = reactions.some(
                  (item) => item.emoji === emoji && item.mine
                )
                return (
                  <Button
                    type="button"
                    key={emoji}
                    size="sm"
                    variant="weak"
                    color={selected ? "primary" : "dark"}
                    aria-pressed={selected}
                    disabled={selected}
                    onClick={() => toggle(emoji, name)}
                  >
                    <span aria-hidden>{emoji}</span>
                    {name}
                    {selected && <Check aria-hidden size={14} />}
                  </Button>
                )
              })}
            </div>
            {!matches.length && (
              <SearchEmpty description="‘축하’처럼 이름으로 찾아보세요." />
            )}
            <Button
              type="button"
              size="sm"
              variant="weak"
              color="dark"
              onClick={() => setOpen(false)}
            >
              닫기
            </Button>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

export { EmojiReactionButton, ReactionBar, type Reaction }
