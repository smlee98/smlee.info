"use client"

import { useState } from "react"
import { format, startOfDay } from "date-fns"

import { Button } from "@/components/ui/button"
import type { DateRange } from "@/components/ui/calendar"
import { DataTable } from "@/components/ui/data-table"
import { DateRangePicker } from "@/components/ui/date-picker"

export default function Example({
  selection = true,
  pageSize = 3,
  density = "default",
  pagination = "auto",
}: {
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
  const [today] = useState(() => startOfDay(new Date()))
  const rows = ["검색", "메뉴", "홈", "프로필", "설정", "통계"]
    .map((name, i) => ({
      name,
      changes: [12, 3, 8, 19, 5, 2][i],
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
        rows={rows.slice(manual ? limit - pageSize : 0, limit)}
        label="변경 내역"
        rowKey={(r) => r.name}
        columns={[
          {
            id: "name",
            label: "작업",
            width: 72,
            render: (r) => r.name,
            compare: (a, b) => a.name.localeCompare(b.name, "ko"),
          },
          {
            id: "date",
            label: "수정일",
            width: 80,
            render: (r) => format(r.date, "MM.dd"),
            compare: (a, b) => a.date.getTime() - b.date.getTime(),
          },
          {
            id: "changes",
            label: "변경 수",
            width: 84,
            render: (row) => (
              <span className="tabular-nums">{row.changes}건</span>
            ),
            compare: (a, b) => a.changes - b.changes,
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
