"use client"

import * as React from "react"
import { Star } from "lucide-react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { inside, useGesture } from "./gesture"
import styles from "./rating.module.css"
import { cn } from "./utils"

type RatingProps = {
  value: number
  label: string
  max?: number
  labels?: readonly string[]
  compact?: boolean
  className?: string
} & (
  | { readOnly: true; count?: number; onChange?: never }
  | { readOnly?: false; onChange: (value: number) => void; count?: never }
)

function StarMark({
  amount,
  preview = 0,
}: {
  amount: number
  preview?: number
}) {
  return (
    <span
      aria-hidden
      className={styles.mark}
      data-preview={preview > amount || undefined}
    >
      <Star className={styles.base} strokeWidth={1.8} />
      {preview > amount && (
        <Star
          className={styles.outline}
          strokeWidth={1.8}
          style={{ clipPath: "inset(0 " + (1 - preview) * 100 + "% 0 0)" }}
        />
      )}
      {amount > 0 && (
        <Star
          className={styles.fill}
          strokeWidth={1.8}
          style={{ clipPath: "inset(0 " + (1 - amount) * 100 + "% 0 0)" }}
        />
      )}
    </span>
  )
}

function RadioGroupItem({
  value,
  onPreview,
  label,
}: {
  value: number
  onPreview: (value: number) => void
  label: string
}) {
  const gesture = useGesture<HTMLButtonElement>(false)
  return (
    <RadioGroupPrimitive.Item
      data-slot="rating-item"
      className={styles.item}
      value={String(value)}
      aria-label={label}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onPreview(value)
      }}
      onPointerDown={(event) => gesture.start(event, () => onPreview(0))}
      onPointerMove={(event) => {
        const contact = gesture.move(event)
        if (
          contact &&
          !inside(
            event.currentTarget.getBoundingClientRect(),
            event.clientX,
            event.clientY
          )
        ) {
          onPreview(0)
        }
      }}
      onPointerUp={(event) => {
        if (!gesture.finish(event)) return
        if (
          !inside(
            event.currentTarget.getBoundingClientRect(),
            event.clientX,
            event.clientY
          )
        ) {
          gesture.suppressNextClick(event.pointerId)
          onPreview(0)
        }
      }}
      onPointerCancel={gesture.interrupt}
      onLostPointerCapture={gesture.interrupt}
      onClickCapture={gesture.blockClick}
      onClick={(event) => event.currentTarget.focus()}
    />
  )
}

function Rating({
  value,
  label,
  max = 5,
  labels = [],
  compact = false,
  className,
  readOnly,
  count,
  onChange,
}: RatingProps) {
  const [preview, setPreview] = React.useState(0)
  const limit = Number.isFinite(max) ? Math.max(1, Math.trunc(max)) : 5
  const selected = Math.max(
    0,
    Math.min(limit, Number.isFinite(value) ? value : 0)
  )
  const score = readOnly ? selected : Math.round(selected * 2) / 2
  const steps = Array.from({ length: limit }, (_, index) => index + 1)
  const description = labels[score * 2 - 1]
  const display = readOnly ? String(score) : score ? score + "점" : "미선택"

  if (readOnly) {
    const total =
      count === undefined ? "" : "평가 " + count.toLocaleString("ko-KR") + "건"
    return (
      <div
        className={cn(styles.rating, styles.summary, className)}
        data-slot="rating"
        data-readonly="true"
        role="img"
        aria-label={[label, limit + "점 만점에 " + score + "점", total]
          .filter(Boolean)
          .join(", ")}
      >
        <div className={styles.stars} aria-hidden>
          {steps.map((step) => (
            <StarMark
              key={step}
              amount={Math.min(1, Math.max(0, score - step + 1))}
            />
          ))}
        </div>
        <strong>{display}</strong>
        {total && <span className={styles.count}>{total}</span>}
      </div>
    )
  }

  function handleKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        'button[role="radio"]'
      )
    )
    const index = items.findIndex((item) => item === event.target)
    if (index < 0) return
    let next = index
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowUp":
        next = Math.max(0, index - 1)
        break
      case "ArrowRight":
      case "ArrowDown":
        next = Math.min(items.length - 1, index + 1)
        break
      case "Home":
        next = 0
        break
      case "End":
        next = items.length - 1
        break
      case "Enter":
        break
      default:
        return
    }
    setPreview(0)
    event.preventDefault()
    const item = items[next]
    item.focus()
    if (item.getAttribute("aria-checked") !== "true") item.click()
  }

  return (
    <div
      className={cn(styles.rating, className)}
      data-slot="rating"
      data-compact={compact}
    >
      <RadioGroupPrimitive.Root
        data-slot="rating-group"
        className={styles.group}
        aria-label={label}
        value={score ? String(score) : ""}
        loop={false}
        onKeyDownCapture={handleKeys}
        onPointerLeave={() => setPreview(0)}
        onValueChange={(next) => {
          setPreview(0)
          onChange(Number(next))
        }}
      >
        {steps.map((step) => (
          <span key={step} className={styles.star}>
            <StarMark
              amount={Math.min(1, Math.max(0, score - step + 1))}
              preview={Math.min(1, Math.max(0, preview - step + 1))}
            />
            {[step - 0.5, step].map((value) => {
              const text = labels[value * 2 - 1]
              return (
                <RadioGroupItem
                  key={value}
                  value={value}
                  onPreview={setPreview}
                  label={value + "점" + (text ? " · " + text : "")}
                />
              )
            })}
          </span>
        ))}
      </RadioGroupPrimitive.Root>
      <div
        className={score ? styles.result : "sr-only"}
        role="status"
        aria-atomic="true"
      >
        <strong>{display}</strong>
        {!compact && description && <span>{description}</span>}
      </div>
    </div>
  )
}

export { Rating }
