"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { RadioGroup } from "radix-ui"

import { cn } from "@/lib/utils"

type RatingProps = Omit<
  React.ComponentProps<typeof RadioGroup.Root>,
  "value" | "defaultValue" | "onValueChange" | "children"
> & {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  max?: number
  readOnly?: boolean
}
export function Rating({
  value,
  defaultValue = 0,
  max = 5,
  onValueChange,
  readOnly,
  className,
  disabled,
  ...props
}: RatingProps) {
  const [preview, setPreview] = useState<number>()
  const [local, setLocal] = useState(defaultValue)
  const current = value ?? local
  const stars = Array.from({ length: max }, (_, i) => i + 1)
  const hovered = disabled || readOnly ? undefined : preview
  function star(n: number) {
    return (
      <Star
        aria-hidden
        strokeWidth={1.8}
        className={cn(
          "size-5 transition-[color,scale] motion-reduce:transition-none forced-colors:stroke-[ButtonText]",
          n <= (hovered ?? current)
            ? "fill-amber-400 text-amber-600 dark:text-amber-400"
            : "text-foreground/50 dark:text-foreground/40",
          hovered === n && "scale-110",
          hovered !== undefined &&
            n > current &&
            n <= hovered &&
            "fill-amber-500/35 dark:fill-amber-400/35",
          hovered !== undefined &&
            n <= current &&
            n > hovered &&
            "text-amber-600 dark:text-amber-400"
        )}
      />
    )
  }
  if (readOnly)
    return (
      <span
        role="img"
        data-slot="rating"
        aria-label={
          (props["aria-label"] ?? "평점") +
          ": " +
          max +
          "점 만점에 " +
          current +
          "점"
        }
        className={cn("inline-flex gap-2", className)}
      >
        {stars.map((n) => (
          <span key={n}>{star(n)}</span>
        ))}
      </span>
    )
  return (
    <RadioGroup.Root
      data-slot="rating"
      aria-label="평점"
      orientation="horizontal"
      value={value == null ? undefined : String(value)}
      defaultValue={String(defaultValue)}
      onValueChange={(next) => {
        setLocal(Number(next))
        setPreview(undefined)
        onValueChange?.(Number(next))
      }}
      disabled={disabled}
      className={cn("inline-flex items-center", className)}
      {...props}
    >
      {stars.map((n) => (
        <RadioGroup.Item
          key={n}
          value={String(n)}
          aria-label={n + "점"}
          onPointerEnter={(e) => {
            if (!disabled && e.pointerType === "mouse") setPreview(n)
          }}
          onPointerLeave={() => setPreview(undefined)}
          onKeyDown={() => setPreview(undefined)}
          onPointerCancel={() => setPreview(undefined)}
          className="grid size-8 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 pointer-coarse:size-9"
        >
          {star(n)}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
