// Adapted from src/components/ui/toggle-group.tsx
"use client"

import * as React from "react"
import { useState } from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import type { ContributionMapProps } from "./props"

import "./style.css"

function ToggleGroup({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={className}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={className}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }

export function ContributionMap({
  days,
  end,
  month,
  onDay,
  onMonth,
}: ContributionMapProps) {
  const [active, set] = useState(end)
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))]
  const visible = days.filter((d) => !month || d.date.startsWith(month))
  const chosen = visible.find((d) => d.date === active) ?? visible.at(-1)
  return (
    <div className="smlee-github-contributions">
      <strong>
        지난 1년 · {days.reduce((n, d) => n + (d.count ?? 0), 0)}건
      </strong>
      {onMonth && (
        <NativeSelect
          plain
          className="smlee-input"
          aria-label="활동 월"
          value={month ?? ""}
          onChange={(e) => onMonth(e.target.value)}
        >
          <NativeSelectOption value="">전체</NativeSelectOption>
          {months.map((m) => (
            <NativeSelectOption key={m}>{m}</NativeSelectOption>
          ))}
        </NativeSelect>
      )}
      <ToggleGroup
        type="single"
        value={chosen?.date ?? ""}
        rovingFocus={false}
        aria-label="활동 날짜"
        className="smlee-github-contributions-grid"
        onKeyDown={(e) => {
          const all = [...e.currentTarget.querySelectorAll("button")],
            i = all.indexOf(document.activeElement as HTMLButtonElement),
            next = (
              {
                ArrowRight: 7,
                ArrowLeft: -7,
                ArrowUp: -1,
                ArrowDown: 1,
              } as Record<string, number>
            )[e.key]
          if (next) {
            e.preventDefault()
            all[i + next]?.focus()
          }
        }}
      >
        {visible.map(({ date, count }) => (
          <ToggleGroupItem
            value={date}
            key={date}
            aria-label={date + " " + (count === null ? "미집계" : count + "건")}
            data-count={count ?? "missing"}
            style={{ opacity: count ? Math.min(1, 0.35 + count / 12) : 1 }}
            onClick={() => {
              set(date)
              onDay(date)
            }}
          />
        ))}
      </ToggleGroup>
      <output>
        {chosen?.date ?? "활동 없음"} ·{" "}
        {chosen?.count != null ? chosen.count + "건" : "미집계"}
      </output>
    </div>
  )
}
