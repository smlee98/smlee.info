"use client"

import { useState } from "react"
import { addDays, format, parseISO, startOfWeek, subDays } from "date-fns"

type Activity = { date: string; count: number; level: number }
const palettes = {
  winter: ["#8495ab33", "#a6d5fc", "#6eb7f1", "#3085db", "#2058a5"],
  halloween: ["#8495ab33", "#ffdaa0", "#ffab58", "#f47736", "#bb4829"],
} as const
const levels = [
  "0102012",
  "1200201",
  "0210321",
  "0210130",
  "2301302",
  "1024423",
  "0422302",
  "0321413",
  "4220012",
  "2032241",
  "1202310",
  "3130213",
].join("")
const sample = Array.from(levels, (value, index) => ({
  date: new Date(Date.UTC(2026, 10, 29 + index)).toISOString().slice(0, 10),
  count: Number(value),
  level: Number(value),
}))

export default function Example({
  contributions,
  theme = "default",
  githubProfileUrl = "https://github.com/smlee98",
}: {
  theme?: string
  contributions?: Activity[]
  githubProfileUrl?: string
} = {}) {
  const data = contributions?.length ? contributions : sample
  const [active, setActive] = useState<string>()
  const current =
    data.find((day) => day.date === active) ??
    data.find((day) => day.date === "2026-12-31") ??
    data[data.length - 1]
  const week = startOfWeek(parseISO(current.date))
  const weekCount = data
    .filter(
      (day) =>
        day.date >= format(week, "yyyy-MM-dd") &&
        day.date < format(addDays(week, 7), "yyyy-MM-dd")
    )
    .reduce((sum, day) => sum + day.count, 0)
  const total = data.reduce((sum, day) => sum + day.count, 0)
  const days = Array.from({ length: parseISO(data[0].date).getDay() }, (_, i) =>
    format(subDays(parseISO(data[0].date), i + 1), "yyyy-MM-dd")
  )
  const palette =
    theme === "winter" || theme === "halloween" ? palettes[theme] : undefined
  const colors = [
    "bg-foreground/8",
    "bg-primary/25",
    "bg-primary/45",
    "bg-primary/70",
    "bg-primary",
  ]
  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <strong className="text-lg">
          GitHub 기여 {total.toLocaleString("ko-KR")}건
        </strong>
        <a
          className="text-sm underline underline-offset-4"
          href={githubProfileUrl}
          target="_blank"
          rel="noreferrer"
        >
          {data === sample ? "예시 데이터 · GitHub" : "GitHub 프로필"}
        </a>
      </div>
      <div className="grid grid-cols-2 gap-2 tabular-nums" role="status">
        <span className="text-sm">
          {format(week, "M월 d일")} 주간 <strong>{weekCount}건</strong>
        </span>
        <span className="text-end text-sm">
          {format(parseISO(current.date), "M월 d일")}{" "}
          <strong>{current.count}건</strong>
        </span>
      </div>
      <div
        className="grid auto-cols-[14px] grid-flow-col grid-rows-7 gap-0.5 overflow-x-auto p-1"
        aria-label="일별 기여"
        role="group"
        onKeyDown={(e) => {
          const step = {
            ArrowRight: 7,
            ArrowLeft: -7,
            ArrowUp: -1,
            ArrowDown: 1,
          }[e.key]
          if (!step) return
          e.preventDefault()
          const index = data.findIndex((item) => item.date === current.date)
          const next = Math.max(0, Math.min(data.length - 1, index + step))
          e.currentTarget.querySelectorAll("button")[next]?.focus()
        }}
      >
        {days.map((day) => (
          <span key={day} />
        ))}
        {data.map(({ date, count, level }) => (
          <button
            key={date}
            style={{ backgroundColor: palette?.[level] }}
            type="button"
            aria-label={date + " " + count + "건"}
            tabIndex={current.date === date ? 0 : -1}
            aria-current={current.date === date || undefined}
            className={
              "size-3.5 rounded-[3px] outline-ring focus-visible:outline-2 aria-[current=true]:ring-2 aria-[current=true]:ring-foreground " +
              colors[level]
            }
            onPointerEnter={() => setActive(date)}
            onFocus={() => setActive(date)}
            onClick={() => setActive(date)}
          />
        ))}
      </div>
    </div>
  )
}
