// Adapted from src/components/ui/rating.tsx
"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { RadioGroup } from "radix-ui"

import type { RatingProps } from "./props"

import "./style.css"

type RatingControlProps = Omit<
  React.ComponentProps<typeof RadioGroup.Root>,
  "value" | "defaultValue" | "onValueChange" | "children"
> & {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  max?: number
  readOnly?: boolean
  labels?: string[]
  onPreviewChange?: (value: number) => void
}
export function RatingControl({
  value,
  defaultValue = 0,
  max = 5,
  onValueChange,
  readOnly,
  labels,
  onPreviewChange,
  className,
  disabled,
  ...props
}: RatingControlProps) {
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
        size={29}
        fill={n <= current ? "currentColor" : "none"}
      />
    )
  }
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
        onPreviewChange?.(0)
        onValueChange?.(Number(next))
      }}
      disabled={disabled}
      className={className}
      {...props}
    >
      {stars.map((n) => (
        <RadioGroup.Item
          key={n}
          value={String(n)}
          aria-label={n + "점" + (labels?.[n - 1] ? " " + labels[n - 1] : "")}
          data-filled={n <= current}
          data-preview={n <= (hovered ?? 0)}
          onPointerEnter={(e) => {
            if (!disabled && e.pointerType === "mouse") {
              setPreview(n)
              onPreviewChange?.(n)
            }
          }}
          onPointerLeave={() => {
            setPreview(undefined)
            onPreviewChange?.(0)
          }}
          onKeyDown={() => {
            setPreview(undefined)
            onPreviewChange?.(0)
          }}
          onPointerCancel={() => {
            setPreview(undefined)
            onPreviewChange?.(0)
          }}
          className="smlee-rating-star"
        >
          {star(n)}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}

export function Rating({
  label,
  value,
  onChange,
  max = 5,
  labels,
  readOnly,
  count,
}: RatingProps) {
  const [hover, setHover] = useState(0)
  return (
    <div className="smlee-rating">
      <strong>{label}</strong>
      {readOnly ? (
        <div className="smlee-rating-average">
          <Star size={16} fill="currentColor" />
          {value}점 / {max}점 {count != null && "(" + count + "명)"}
        </div>
      ) : (
        <>
          <RatingControl
            className="smlee-rating-stars"
            value={value}
            max={max}
            labels={labels}
            aria-label={label}
            onValueChange={onChange}
            onPreviewChange={setHover}
          />
          <output>
            {hover && hover !== value
              ? "미리보기 " + hover + "점"
              : value
                ? value + "점 " + (labels?.[value - 1] ?? "")
                : "점수를 골라 주세요."}
          </output>
        </>
      )}
    </div>
  )
}
