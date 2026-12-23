"use client"

import { useState } from "react"
import { format, startOfDay } from "date-fns"

import { Button } from "@/components/ui/button"
import type { DateRange } from "@/components/ui/calendar"
import { DataTable } from "@/components/ui/data-table"
import { DateRangePicker } from "@/components/ui/date-picker"

export default function Example() {
  const [range, setRange] = useState<DateRange>()
  const [selected, setSelected] = useState<string[]>([])
  const [limit, setLimit] = useState(3)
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
  return (
    <div className="grid w-full max-w-lg min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <DateRangePicker value={range} onValueChange={setRange} />
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setRange(undefined)
            setSelected([])
          }}
        >
          초기화
        </Button>
      </div>
      <DataTable
        rows={rows.slice(0, limit)}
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
        selected={selected}
        onSelectionChange={setSelected}
        onLoadMore={
          rows.length > limit ? () => setLimit((n) => n + 3) : undefined
        }
      />
      <output className="text-xs text-muted-foreground">
        {rows.length}건 중{" "}
        {rows.filter((r) => selected.includes(r.name)).length}건 선택
      </output>
    </div>
  )
}
