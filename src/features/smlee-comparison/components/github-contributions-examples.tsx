"use client"

import { useState } from "react"

import { GitHubContributions } from "../controls/github-contributions"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../controls/select"
import { ToggleGroup, ToggleGroupItem } from "../controls/toggle-group"
import styles from "./github-contributions-examples.module.css"
import { Specimen } from "./specimen"

const days = Array.from({ length: 366 }, (_, index) => {
  const day = new Date(Date.UTC(2024, 0, 1 + index))
  const date = day.toISOString().slice(0, 10)
  const weekday = day.getUTCDay()
  const pace = 3 + 2 * Math.sin(index / 17) + Math.cos(index / 35)
  const variation = (Math.sin(index * 37.15) + Math.sin(index * 5.76)) * 1.6
  const count =
    date === "2024-02-29"
      ? 7
      : Math.max(
          0,
          Math.round(
            pace + variation - (weekday === 0 || weekday === 6 ? 4 : 0)
          )
        )
  return { date, count, level: Math.min(4, Math.ceil(count / 2)) }
})
const leap = days
  .slice(0, 91)
  .map((day) =>
    day.date === "2024-02-27"
      ? { ...day, count: null, level: 0 }
      : day.date === "2024-02-28"
        ? { ...day, count: 0, level: 0 }
        : day
  )
const dates = ["2024-02-27", "2024-02-28", "2024-02-29"]
const months = Array.from({ length: 12 }, (_, index) =>
  String(index + 1).padStart(2, "0")
)
export function GitHubContributionsPreview() {
  return <GitHubContributions days={days} compact />
}

function ActivityExample({ mode }: { mode: "year" | "month" | "leap" }) {
  const [month, setMonth] = useState("02")
  const [date, setDate] = useState(dates[0])
  const visible =
    mode === "year" ? days.slice(1) : mode === "leap" ? leap : days
  const monthly = mode === "month"
  const daily = mode === "leap"
  const source = `"use client"

${daily ? 'import { useState } from "react"\nimport { ToggleGroup, ToggleGroupItem } from "@/features/smlee-comparison/controls/toggle-group"\n' : monthly ? 'import { useState } from "react"\nimport { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/smlee-comparison/controls/select"\n' : ""}import { GitHubContributions } from "@/features/smlee-comparison/controls/github-contributions"
${monthly ? 'import styles from "@/features/smlee-comparison/components/github-contributions-examples.module.css"\n' : ""}import { PreviewSurface } from "@/features/smlee-comparison/components/specimen"

export function Example() {
  const days = Array.from({ length: ${daily ? 91 : 366} }, (_, index) => {
    const day = new Date(Date.UTC(2024, 0, 1 + index))
    const date = day.toISOString().slice(0, 10)
    const weekday = day.getUTCDay()
    const pace = 3 + 2 * Math.sin(index / 17) + Math.cos(index / 35)
    const variation = (Math.sin(index * 37.15) + Math.sin(index * 5.76)) * 1.6
    ${daily ? 'if (date === "2024-02-27") return { date, count: null, level: 0 }\n    if (date === "2024-02-28") return { date, count: 0, level: 0 }\n    ' : ""}const count = date === "2024-02-29" ? 7 : Math.max(0, Math.round(pace + variation - (weekday === 0 || weekday === 6 ? 4 : 0)))
    return { date, count, level: Math.min(4, Math.ceil(count / 2)) }
  })
  ${daily ? 'const [date, setDate] = useState("' + date + '")\n  const visible = days' : monthly ? 'const [month, setMonth] = useState("' + month + '")\n  const visible = days' : "const visible = days.slice(1)"}
  return (
    <PreviewSurface>
      <GitHubContributions days={visible}${monthly ? " key={month} month={month}" : daily ? " selectedDate={date} onDay={day => setDate(day.date)}" : ""} />
      ${
        monthly
          ? `<Select value={month} onValueChange={setMonth}>
        <SelectTrigger className={styles.select} aria-label="조회 월"><SelectValue /></SelectTrigger>
        <SelectContent>
          {${JSON.stringify(months)}.map(value =>
            <SelectItem key={value} value={value}>{Number(value)}월</SelectItem>
          )}
        </SelectContent>
      </Select>`
          : daily
            ? `<ToggleGroup type="single" value={date} aria-label="날짜" onValueChange={value => { if (value) setDate(value) }}>
        {${JSON.stringify(dates)}.map(day => <ToggleGroupItem key={day} value={day}>{day.slice(-2)}일</ToggleGroupItem>)}
      </ToggleGroup>`
            : ""
      }
    </PreviewSurface>
  )
}`
  return (
    <Specimen
      source={source}
      tools={
        daily ? (
          <ToggleGroup
            type="single"
            value={date}
            aria-label="날짜"
            onValueChange={(value) => {
              if (value) setDate(value)
            }}
          >
            {dates.map((day) => (
              <ToggleGroupItem key={day} value={day}>
                {day.slice(-2)}일
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : (
          monthly && (
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className={styles.select} aria-label="조회 월">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((value) => (
                  <SelectItem key={value} value={value}>
                    {Number(value)}월
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        )
      }
    >
      <GitHubContributions
        key={monthly ? month : mode}
        days={visible}
        month={monthly ? month : undefined}
        selectedDate={daily ? date : undefined}
        onDay={daily ? (day) => setDate(day.date) : undefined}
      />
    </Specimen>
  )
}

export function GitHubContributionsExamples() {
  return (
    <>
      <section>
        <h2 id="example">최근 365일</h2>
        <p>
          2024년 마지막 날을 기준으로 만든 예시예요. 칸을 가리키거나 눌러 날짜별
          활동 건수를 확인해 보세요.
        </p>
        <ActivityExample mode="year" />
      </section>
      <section>
        <h2 id="usage">월별 활동</h2>
        <p>
          월을 바꾸면 해당 월의 활동 합계를 볼 수 있어요. 방향키로 하루씩 또는
          한 주씩 이동해 보세요.
        </p>
        <ActivityExample mode="month" />
      </section>
      <section>
        <h2 id="navigation">기록이 없는 날</h2>
        <p>
          2월 27일에는 기록이 없고, 28일에는 활동이 0건이에요. 윤년인 2024년 2월
          29일에는 7건을 기록했어요.
        </p>
        <ActivityExample mode="leap" />
      </section>
    </>
  )
}
