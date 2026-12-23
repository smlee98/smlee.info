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
  function star(n: number) {
    return (
      <Star
        aria-hidden
        className={cn(
          "size-5 transition-[color,scale] motion-reduce:transition-none",
          n <= (preview ?? current)
            ? "fill-current text-amber-500 dark:text-amber-400"
            : "text-foreground/25",
          preview === n && "scale-110"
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
          className="grid size-8 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {star(n)}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
