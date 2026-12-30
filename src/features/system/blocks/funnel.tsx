"use client"

import { useId, useState } from "react"
import { ListFilter } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Funnel = {
  label: string
  visits: number
  starts: number
  verified: number
  joined: number
}
const examples: Funnel[] = [
  { label: "모바일", visits: 4820, starts: 2160, verified: 1498, joined: 1089 },
  {
    label: "데스크톱",
    visits: 3190,
    starts: 1434,
    verified: 1270,
    joined: 1056,
  },
  { label: "태블릿", visits: 123, starts: 11, verified: 0, joined: 0 },
]
const num = new Intl.NumberFormat("ko-KR")
const pct = new Intl.NumberFormat("ko-KR", {
  style: "percent",
  maximumFractionDigits: 1,
})
const rate = (value: number, base: number) =>
  base > 0 ? pct.format(value / base) : "—"

export default function Example({
  devices = examples,
  cohort = devices === examples ? "12.01–12.07 · 신규 방문 그룹" : undefined,
}: { devices?: readonly Funnel[]; cohort?: string } = {}) {
  const id = useId()
  const [device, setDevice] = useState("all")
  const all = {
    label: "모든 기기",
    visits: 0,
    starts: 0,
    verified: 0,
    joined: 0,
  }
  for (const row of devices) {
    all.visits += row.visits
    all.starts += row.starts
    all.verified += row.verified
    all.joined += row.joined
  }
  const stats = devices.find((d) => d.label === device) ?? all
  const data = [
    { label: "방문", people: stats.visits },
    { label: "시작", people: stats.starts },
    { label: "인증", people: stats.verified },
    { label: "가입", people: stats.joined },
  ]
  return (
    <section
      data-block-preview="funnel"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[52rem] min-w-0 text-sm [&_button]:min-h-11"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-4 @min-[36rem]:px-6">
        <div>
          {cohort && (
            <p className="text-xs leading-4 font-medium text-muted-foreground tabular-nums">
              {cohort}
            </p>
          )}
          <h3 id={id} className="text-xl font-semibold tracking-tight">
            가입 전환 단계
          </h3>
        </div>
        <Select
          value={stats === all ? "all" : stats.label}
          onValueChange={setDevice}
        >
          <SelectTrigger className="gap-2" size="sm" aria-label="접속 기기">
            <ListFilter aria-hidden className="size-3.5" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">모든 기기</SelectItem>
            {devices.map(({ label }) => (
              <SelectItem value={label} key={label}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </header>
      <div className="grid min-w-0 grid-cols-1 items-center gap-5 p-4 @min-[36rem]:p-6 @min-[43rem]:grid-cols-[.95fr_1.15fr] @min-[43rem]:gap-8">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted-foreground">
            방문부터 가입까지
          </p>
          <div
            role="status"
            className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1"
          >
            <strong className="text-3xl font-semibold tracking-[-.04em] tabular-nums">
              {rate(stats.joined, stats.visits)}
            </strong>
            <span className="text-xs text-muted-foreground">
              {num.format(stats.visits)}명 중 {num.format(stats.joined)}명
            </span>
          </div>
          <div className="mt-6 grid gap-2">
            {data.map((stage, index) => {
              const total = Math.max(1, stats.visits)
              const lost =
                stage.people - (data[index + 1]?.people ?? stage.people)
              return (
                <div key={stage.label} className="grid gap-1">
                  <div className="flex items-baseline justify-between">
                    <span className="font-medium">
                      {stage.label} {num.format(stage.people)}명
                    </span>
                    {lost > 0 && (
                      <span className="text-xs text-muted-foreground">
                        이탈 {num.format(lost)}명
                      </span>
                    )}
                  </div>
                  <div aria-hidden className="flex h-5 gap-0.5">
                    <span
                      className="rounded-sm bg-primary duration-200 motion-safe:transition-[width]"
                      style={{
                        width: ((stage.people - lost) / total) * 100 + "%",
                      }}
                    />
                    <span
                      className="rounded-sm bg-muted-foreground/25"
                      style={{ width: (lost / total) * 100 + "%" }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="min-w-0">
          <Table
            aria-label="전환 및 이탈"
            className="table-fixed text-[13px] tabular-nums @max-[19rem]:text-xs [&_td]:px-2 [&_td]:text-end @max-[19rem]:[&_td]:px-1.5 [&_th]:px-2 @max-[19rem]:[&_th]:px-1.5 [&_th:not(:first-child)]:text-end!"
          >
            <TableHeader>
              <TableRow>
                <TableHead className="w-[21%]">단계</TableHead>
                <TableHead>인원</TableHead>
                <TableHead>전환율</TableHead>
                <TableHead>이탈</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((step, index) => {
                const previous = data[index - 1]?.people
                return (
                  <TableRow key={step.label}>
                    <th scope="row" className="font-medium">
                      {step.label}
                    </th>
                    <TableCell>{num.format(step.people)}</TableCell>
                    <TableCell className="font-semibold text-(--ui-secondary-fg,var(--foreground))">
                      {index ? rate(step.people, previous) : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {index && previous > 0
                        ? num.format(previous - step.people)
                        : "—"}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <div className="mt-5 grid gap-1.5">
            {devices.map((d) => (
              <button
                key={d.label}
                onClick={() => setDevice(d.label)}
                aria-pressed={device === d.label}
                className="flex justify-between gap-2 rounded-xl px-2 py-2 ring-ring focus-visible:ring-2 aria-pressed:bg-muted"
              >
                <span>{d.label}</span>
                <span className="tabular-nums">{rate(d.joined, d.visits)}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs/5 break-keep text-muted-foreground">
            직전 단계와 비교한 값이에요.{" "}
            {data.some((d) => d.people === 0)
              ? "직전 단계가 0명이면 전환율을 계산할 수 없어 —로 표시해요."
              : "인원과 이탈은 명 단위예요."}
          </p>
        </div>
      </div>
    </section>
  )
}
