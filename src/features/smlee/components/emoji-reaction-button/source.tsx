// Adapted from src/components/ui/emoji-reaction-button.tsx
"use client"

import { useId, useRef, useState } from "react"
import { Check, Plus } from "lucide-react"
import { Toggle as Primitive } from "radix-ui"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"
import { TextInput } from "@/features/smlee/components/input"

import type { ReactionProps } from "./props"

import "./style.css"

type ReactionControlProps = Omit<
  React.ComponentProps<typeof Primitive.Root>,
  "children"
> & {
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
}: ReactionControlProps) {
  const [local, setLocal] = useState(defaultPressed)
  const [touched, setTouched] = useState(false)
  const selected = pressed ?? local
  return (
    <Primitive.Root
      data-slot="emoji-reaction-button"
      pressed={selected}
      onPressedChange={(next) => {
        setTouched(true)
        setLocal(next)
        onPressedChange?.(next)
      }}
      className={className}
      {...props}
    >
      <span
        key={String(selected)}
        aria-hidden
        data-slot="reaction-mark"
        data-animated={touched}
        data-on={selected}
      >
        {emoji}
      </span>
      <b key={count} data-added={selected}>
        {count}
      </b>
      {selected && <Check size={15} strokeWidth={2.3} />}
    </Primitive.Root>
  )
}

const choices = [
  ["👏", "박수"],
  ["💙", "파란 하트"],
  ["🎉", "축하"],
  ["💡", "아이디어"],
  ["👍", "좋아요"],
  ["🎶", "음악"],
  ["🌊", "물결"],
  ["✨", "반짝임"],
]
function name(emoji: string) {
  return choices.find(([icon]) => icon === emoji)?.[1] ?? emoji
}
export function Reaction({ reactions, onToggle, onSearch }: ReactionProps) {
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState("")
  const trigger = useRef<HTMLButtonElement>(null),
    id = useId()
  const results = choices.filter(
    ([emoji, label]) =>
      label.includes(query.trim()) || emoji.includes(query.trim())
  )
  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }
  return (
    <div
      className="smlee-emoji-reaction-button"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close()
      }}
    >
      {reactions
        .filter((r) => r.count > 0)
        .map((r) => (
          <EmojiReactionButton
            key={r.emoji}
            emoji={r.emoji}
            count={r.count}
            pressed={r.mine}
            aria-label={name(r.emoji) + " " + r.count + "명"}
            onPressedChange={() => onToggle(r.emoji)}
          />
        ))}
      <ControlButton
        variant="plain"
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-label="반응 추가"
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        <Plus size={20} strokeWidth={1.8} />
      </ControlButton>
      {open && (
        <div className="smlee-emoji-reaction-button-picker" id={id}>
          <TextInput
            variant="plain"
            type="search"
            aria-label="반응 검색"
            placeholder="박수, 축하, 음악"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              onSearch?.(e.target.value)
            }}
          />
          <div>
            {results.map(([emoji, label]) => (
              <ControlButton
                variant="plain"
                key={emoji}
                type="button"
                aria-pressed={reactions.some(
                  (r) => r.emoji === emoji && r.mine
                )}
                onClick={() => {
                  onToggle(emoji)
                  close()
                }}
              >
                <span aria-hidden>{emoji}</span>
                {label}
              </ControlButton>
            ))}
          </div>
          {!results.length && <p>다른 이름으로 찾아보세요.</p>}
        </div>
      )}
    </div>
  )
}
