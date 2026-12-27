"use client"

import { Heart } from "lucide-react"

import { Toggle } from "@/components/ui/toggle"

export default function Example({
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
  return (
    <Toggle
      size={size}
      disabled={disabled}
      pressed={onEdit ? pressed : undefined}
      defaultPressed={pressed}
      onPressedChange={(pressed) => onEdit?.({ pressed })}
      variant={variant}
      className="data-[state=on]:bg-rose-600 data-[state=on]:text-white data-[state=on]:[&_svg]:fill-current"
    >
      <Heart
        aria-hidden
        className="transition-[fill] duration-150 motion-reduce:transition-none"
      />
      좋아요
    </Toggle>
  )
}
