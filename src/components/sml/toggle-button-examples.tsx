"use client"

import { useState } from "react"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heart,
  Italic,
  Underline,
} from "lucide-react"

import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function ToggleExample({
  variant = "default",
  size = "default",
  pressed = false,
  disabled = false,
  onEdit,
}: {
  variant?: "default" | "outline"
  size?: "default" | "sm" | "lg"
  pressed?: boolean
  disabled?: boolean
  onEdit?: (next: { pressed: boolean }) => void
} = {}) {
  const [liked, setLiked] = useState(pressed)
  const active = onEdit ? pressed : liked
  return (
    <div className="grid justify-items-start gap-3">
      <p className="text-lg font-semibold">오늘의 산책 기록</p>
      <div className="flex items-center gap-3">
        <Toggle
          size={size}
          disabled={disabled}
          pressed={onEdit ? pressed : undefined}
          defaultPressed={pressed}
          onPressedChange={(pressed) => {
            setLiked(pressed)
            onEdit?.({ pressed })
          }}
          variant={variant}
          className="min-h-11 px-4 text-[15px] data-[state=on]:bg-rose-600 data-[state=on]:text-white data-[state=on]:[&_svg]:fill-current"
        >
          <Heart
            aria-hidden
            className="transition-[fill] duration-150 motion-reduce:transition-none"
          />
          좋아요
        </Toggle>
        <output className="text-[15px] tabular-nums">
          {active ? 13 : 12}명이 좋아해요.
        </output>
      </div>
    </div>
  )
}

export function AlignmentExample() {
  const [formats, setFormats] = useState<string[]>([])
  const [align, setAlign] = useState<"left" | "center" | "right">("left")
  return (
    <div className="grid justify-items-center gap-3">
      <ToggleGroup
        type="multiple"
        aria-label="글자 서식"
        value={formats}
        onValueChange={setFormats}
        className="[&_button]:size-11"
      >
        <ToggleGroupItem value="bold" aria-label="굵게">
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="기울임">
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="밑줄">
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        type="single"
        aria-label="문단 정렬"
        className="[&_button]:size-11"
        value={align}
        onValueChange={(value) => {
          if (value) setAlign(value as typeof align)
        }}
      >
        <ToggleGroupItem value="left" aria-label="왼쪽">
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="가운데">
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="오른쪽">
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>
      <p
        className="w-56 max-w-full rounded-xl bg-muted/60 px-3 py-3 text-[15px] leading-6 break-keep text-foreground"
        style={{
          textAlign: align,
          fontWeight: formats.includes("bold") ? 700 : 400,
          fontStyle: formats.includes("italic") ? "italic" : "normal",
          textDecoration: formats.includes("underline") ? "underline" : "none",
        }}
      >
        팀 문서를 한곳에서 정리해요.
      </p>
    </div>
  )
}

export function BookmarkExample({
  pressed,
  color,
  update,
}: {
  pressed?: string
  color?: string
  update?: (key: string, value: string) => void
} = {}) {
  const [local, setSaved] = useState(false)
  const saved = pressed === undefined ? local : pressed === "true"
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-pressed={saved}
        aria-label="북마크"
        style={{ color: saved ? color : undefined }}
        onClick={() =>
          update ? update("pressed", String(!saved)) : setSaved(!saved)
        }
        className="group grid size-12 place-items-center rounded-2xl bg-muted text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-[var(--ui-action,var(--primary))]"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        >
          <path
            d="M7 4h10a2 2 0 0 1 2 2v14l-7-4-7 4V6a2 2 0 0 1 2-2Z"
            fill="none"
          />
          <path
            d="M6 5h12v13l-6-3.5L6 18Z"
            fill="currentColor"
            stroke="none"
            className="origin-bottom scale-y-0 group-aria-pressed:scale-y-100 motion-safe:transition-transform motion-safe:duration-200"
          />
        </svg>
      </button>
      <span className="text-[15px]">
        <strong className="block text-base">작은 화면의 여백</strong>
        {saved ? "읽을 목록에 저장됨" : "읽을 목록에 저장"}
      </span>
    </div>
  )
}
