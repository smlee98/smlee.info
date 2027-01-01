"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"

import styles from "./number-value.module.css"

type NumberValueProps = {
  value: number | null | undefined
  unit?: string
  digits?: number
  currency?: string
  motion?: "none" | "roll" | "count" | "slot"
  size?: "inline" | "medium" | "large"
}

function numberFormat(digits?: number, currency?: string) {
  const precision =
    digits === undefined
      ? undefined
      : Math.min(20, Math.max(0, Math.trunc(digits)))
  const monetary = currency && /^[a-z]{3}$/i.test(currency)
  return new Intl.NumberFormat("ko-KR", {
    ...(monetary ? { style: "currency", currency } : {}),
    minimumFractionDigits: precision,
    maximumFractionDigits: precision ?? (monetary ? undefined : 0),
  })
}

export function formatNumber(
  value: number,
  digits?: number,
  currency?: string
) {
  return numberFormat(digits, currency).format(value)
}

export function displayedDifference(
  value: number,
  previous: number,
  digits: number
) {
  const formatter = numberFormat(digits)
  const rounded = (amount: number) =>
    Number(formatter.format(amount).replaceAll(",", ""))
  return rounded(rounded(value) - rounded(previous))
}

function useDisplay(target: number | null, motion: NumberValueProps["motion"]) {
  const [display, setDisplay] = useState({
    value: target,
    previous: target,
    revision: 0,
  })
  const last = useRef(target)

  useLayoutEffect(() => {
    if (motion === "none") return
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    const start = last.current
    let frame = 0

    function finish() {
      cancelAnimationFrame(frame)
      last.current = target
      setDisplay((current) =>
        current.value === target && current.previous === target
          ? current
          : { ...current, value: target, previous: target }
      )
    }

    if (
      media.matches ||
      start === null ||
      target === null ||
      start === target
    ) {
      finish()
      return
    }
    if (motion === "count") {
      const began = performance.now()
      function tick(now: number) {
        if (target === null || start === null) return
        const progress = Math.max(0, Math.min(1, (now - began) / 2500))
        const value = start + (target - start) * (1 - (1 - progress) ** 3)
        last.current = value
        setDisplay((current) => ({ ...current, value, previous: value }))
        if (progress < 1) frame = requestAnimationFrame(tick)
        else finish()
      }
      frame = requestAnimationFrame(tick)
    } else {
      last.current = target
      setDisplay((current) => ({
        value: target,
        previous: start,
        revision: current.revision + 1,
      }))
    }
    media.addEventListener("change", finish)
    return () => {
      cancelAnimationFrame(frame)
      media.removeEventListener("change", finish)
    }
  }, [target, motion])
  return display
}

function Digits({
  text,
  previous,
  up,
  slot,
}: {
  text: string
  previous: string
  up: boolean
  slot: boolean
}) {
  const [finished, setFinished] = useState(false)
  if (finished) return text
  const numbers = text.replace(/\D/g, "")
  const before = previous
    .replace(/\D/g, "")
    .padStart(numbers.length, "0")
    .slice(-numbers.length)
  const last = Array.from(numbers).findLastIndex((c, i) => before[i] !== c)
  let digit = 0
  return Array.from(text, (character, index) => {
    if (!/\d/.test(character)) return character
    const old = before[digit]
    const order = digit++
    if (old === character) return character
    const distance = slot
      ? 10 + ((Number(character) - Number(old) + 10) % 10)
      : 1
    return (
      <span key={index} className={styles.window}>
        <span
          className={styles.reel}
          data-down={!up && !slot}
          onAnimationEnd={order === last ? () => setFinished(true) : undefined}
          style={
            {
              "--steps": distance,
              "--duration": slot ? 1400 + 300 * order : 450,
            } as CSSProperties
          }
        >
          {Array.from({ length: distance + 1 }, (_, i) => (
            <span key={i}>
              {i === distance ? character : String((Number(old) + i) % 10)}
            </span>
          ))}
        </span>
      </span>
    )
  })
}

export function NumberValue({
  value,
  unit = "",
  digits,
  currency,
  motion = "none",
  size = "large",
}: NumberValueProps) {
  const target = value != null && Number.isFinite(value) ? value : null
  const display = useDisplay(target, motion)
  const label =
    target === null ? "값 없음" : formatNumber(target, digits, currency)
  const text =
    motion === "none" || display.value === null || display.value === target
      ? label
      : formatNumber(display.value, digits, currency)
  const previous =
    motion === "none" ||
    display.previous === null ||
    display.previous === display.value
      ? text
      : formatNumber(display.previous, digits, currency)
  const suffix = target === null ? "" : unit
  const moving = motion !== "none" && previous !== text
  return (
    <span data-slot="number-value" data-size={size} className={styles.value}>
      {motion !== "none" && (
        <span className={styles.sr}>
          {label}
          {suffix}
        </span>
      )}
      <span
        className={styles.amount}
        style={
          size === "inline"
            ? undefined
            : ({
                "--letters": Math.max(1, label.length + suffix.length),
              } as CSSProperties)
        }
        aria-hidden={motion !== "none" || undefined}
      >
        <span className={styles.digits} key={display.revision}>
          {moving ? (
            <Digits
              text={text}
              previous={previous}
              up={display.value! > display.previous!}
              slot={motion === "slot"}
            />
          ) : (
            text
          )}
        </span>
        {suffix && <span className={styles.unit}>{suffix}</span>}
      </span>
    </span>
  )
}
