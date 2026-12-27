"use client"

import { useState } from "react"
import { format, parseISO, startOfDay } from "date-fns"

import { useCalendarDay } from "@/hooks/use-calendar-day"
import { Button } from "@/components/ui/button"
import type { DateRange } from "@/components/ui/calendar"
import { DataTable } from "@/components/ui/data-table"
import { DateRangePicker } from "@/components/ui/date-picker"

export default function Example({
  metric = "금액",
  selection = true,
  pageSize = 3,
  density = "default",
  pagination = "auto",
}: {
  metric?: "금액" | "변경 수"
  selection?: boolean
  pageSize?: 3 | 2 | 6
  density?: "default" | "compact" | "relaxed"
  pagination?: "auto" | "manual"
} = {}) {
  const [range, setRange] = useState<DateRange>()
  const [selected, setSelected] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [paging, setPaging] = useState({ pagination, pageSize })
  if (paging.pagination !== pagination || paging.pageSize !== pageSize) {
    setPage(1)
    setPaging({ pagination, pageSize })
  }
  const day = useCalendarDay()
  const today = parseISO(day ?? "2026-12-23")
  const rows = ["검색", "메뉴", "홈", "프로필", "설정", "통계"]
    .map((name, i) => ({
      name,
      changes: [12, 3, 8, 19, 5, 2][i],
      amount: [45000, 9000, 32500, 120000, 18600, 7500][i],
      date: new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - i
      ),
    }))
    .filter(
      (r) =>
        !range ||
        (r.date >= startOfDay(range.from) &&
          (!range.to || r.date <= startOfDay(range.to)))
    )
  const total = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, total)
  const limit = current * pageSize
  const manual = pagination === "manual"
  return (
    <div
      className={[
        "grid w-full max-w-lg min-w-0 gap-3",
        density === "compact"
          ? "[&_td]:py-1"
          : density === "relaxed"
            ? "[&_td]:py-4"
            : "",
      ].join(" ")}
    >
      <div className="flex flex-wrap items-center justify-between gap-1">
        <DateRangePicker
          value={range}
          onValueChange={(next) => {
            setRange(next)
            setPage(1)
          }}
        />
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setRange(undefined)
            setSelected([])
            setPage(1)
          }}
        >
          초기화
        </Button>
      </div>
      <DataTable
        rows={day ? rows : []}
        loading={!day}
        page={{
          offset: manual ? limit - pageSize : 0,
          limit: manual ? pageSize : limit,
        }}
        label="변경 내역"
        rowKey={(r) => r.name}
        columns={[
          {
            id: "name",
            label: "작업",
            width: 58,
            render: (r) => r.name,
            compare: (a, b) => a.name.localeCompare(b.name, "ko"),
          },
          {
            id: "date",
            label: "수정일",
            width: 70,
            render: (r) => (
              <time
                dateTime={format(r.date, "yyyy-MM-dd")}
                className="tabular-nums"
              >
                {format(r.date, "MM.dd")}
              </time>
            ),
            compare: (a, b) => a.date.getTime() - b.date.getTime(),
          },
          {
            id: "metric",
            label: metric,
            width: 76,
            align: "end",
            render: (row) =>
              metric === "금액"
                ? row.amount.toLocaleString("ko-KR") + "원"
                : row.changes + "건",
            compare: (a, b) =>
              metric === "금액" ? a.amount - b.amount : a.changes - b.changes,
          },
        ]}
        selected={selection ? selected : undefined}
        onSelectionChange={selection ? setSelected : undefined}
        onLoadMore={
          !manual && current < total ? () => setPage(current + 1) : undefined
        }
      />
      {manual && total > 1 && (
        <nav
          aria-label="변경 내역 페이지"
          className="flex items-center justify-center gap-2"
        >
          <Button
            size="sm"
            variant="ghost"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            이전
          </Button>
          <span aria-live="polite" className="text-xs tabular-nums">
            {current} / {total}
          </span>
          <Button
            size="sm"
            variant="ghost"
            disabled={current === total}
            onClick={() => setPage(current + 1)}
          >
            다음
          </Button>
        </nav>
      )}
      <output className="text-xs text-muted-foreground">
        {rows.length}건
        {selection &&
          " 중 " +
            rows.filter((r) => selected.includes(r.name)).length +
            "건 선택"}
      </output>
    </div>
  )
}
