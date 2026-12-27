"use client"

import { Fragment, useId, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  History,
  ListFilter,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { DateRange } from "@/components/ui/calendar"
import { DateRangePicker } from "@/components/ui/date-picker"
import { Pagination } from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type WorkRecord = {
  id: string
  name: string
  date: Date
  owner: string
  status: "완료" | "진행 중"
  description: string
}

const sample: WorkRecord[] = [
  {
    id: "W-108",
    name: "12월 활동 보고서",
    date: new Date(2026, 11, 23),
    owner: "김서아",
    status: "완료",
    description: "주간 방문과 가입 수를 검토했어요.",
  },
  {
    id: "W-107",
    name: "문서 접근 권한 점검",
    date: new Date(2026, 11, 22),
    owner: "박하린",
    status: "완료",
    description: "외부 공유가 켜져 있던 문서 3건을 확인했어요.",
  },
  {
    id: "W-106",
    name: "작업실 이관",
    date: new Date(2026, 11, 19),
    owner: "정지우",
    status: "진행 중",
    description: "이관할 자료를 분류하고 있어요.",
  },
  {
    id: "W-105",
    name: "지원팀 요청 분류",
    date: new Date(2026, 11, 17),
    owner: "김서아",
    status: "완료",
    description: "요청 유형과 담당 팀을 연결했어요.",
  },
  {
    id: "W-104",
    name: "사용자 인터뷰",
    date: new Date(2026, 11, 14),
    owner: "정지우",
    status: "진행 중",
    description: "인터뷰 참가자와 일정을 조율하고 있어요.",
  },
  {
    id: "W-103",
    name: "11월 활동 보고서",
    date: new Date(2026, 10, 27),
    owner: "박하린",
    status: "완료",
    description: "11월 수치를 정리했어요.",
  },
  {
    id: "W-102",
    name: "가이드 개정",
    date: new Date(2026, 10, 22),
    owner: "김서아",
    status: "완료",
    description: "문서 작성과 공유 절차를 수정했어요.",
  },
  {
    id: "W-101",
    name: "작업실 백업",
    date: new Date(2026, 10, 18),
    owner: "정지우",
    status: "완료",
    description: "보관용 사본을 준비했어요.",
  },
]
const day = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
const dateText = new Intl.DateTimeFormat("ko-KR", {
  month: "numeric",
  day: "numeric",
})
const collator = new Intl.Collator("ko")
type Sort = { by: "date" | "name"; direction: 1 | -1 }
const pageSize = 4

export default function Example({
  records = sample,
}: { records?: readonly WorkRecord[] } = {}) {
  const id = useId()
  const [range, setRange] = useState<DateRange>()
  const [sort, setSort] = useState<Sort>({ by: "date", direction: -1 })
  const [page, setPage] = useState(0)
  const [expanded, setExpanded] = useState<string>()
  const filtered = records
    .filter((row) => {
      if (!range?.from) return true
      const current = day(row.date)
      const from = day(range.from)
      return current >= from && current <= day(range.to ?? range.from)
    })
    .sort(
      (a, b) =>
        sort.direction *
        (sort.by === "date"
          ? day(a.date) - day(b.date)
          : collator.compare(a.name, b.name))
    )
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages - 1)
  const visible = filtered.slice(current * pageSize, (current + 1) * pageSize)
  function sortBy(by: Sort["by"]) {
    setSort((previous) => ({
      by,
      direction:
        previous.by === by
          ? previous.direction === 1
            ? -1
            : 1
          : by === "name"
            ? 1
            : -1,
    }))
    setPage(0)
    setExpanded(undefined)
  }
  function updateRange(next?: DateRange) {
    setRange(next)
    setPage(0)
    setExpanded(undefined)
  }
  function sortControl(by: Sort["by"], label: string) {
    const Icon = sort.by === by && sort.direction === 1 ? ArrowUp : ArrowDown
    return (
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="-ms-2 px-2"
        onClick={() => sortBy(by)}
      >
        {label}
        {sort.by === by ? (
          <Icon aria-hidden className="size-3" />
        ) : (
          <span aria-hidden className="size-3" />
        )}
      </Button>
    )
  }
  return (
    <section
      data-block-preview="records"
      aria-labelledby={id}
      className="studio-block max-w-[54rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/65 p-[clamp(1rem,4cqw,1.5rem)]">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className="studio-block-icon grid @max-[16rem]:hidden"
          >
            <History size={19} />
          </span>
          <div>
            <h2 id={id} className="text-base font-semibold tracking-tight">
              작업 내역
            </h2>
            <p
              role="status"
              className="flex flex-wrap gap-x-1 text-xs text-muted-foreground tabular-nums"
            >
              <span>{range ? "선택 기간" : "전체 기간"} ·</span>
              <span>총 {filtered.length}건</span>
            </p>
          </div>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <DateRangePicker
            defaultMonth={records.reduce<Date | undefined>(
              (latest, row) =>
                !latest || row.date > latest ? row.date : latest,
              undefined
            )}
            value={range}
            onValueChange={updateRange}
          />
          {range?.from && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => updateRange()}
            >
              기간 지우기
            </Button>
          )}
        </div>
      </div>
      <Table className="w-full table-fixed">
        <TableHeader>
          <TableRow className="bg-muted/45 hover:bg-muted/45">
            <TableHead
              scope="col"
              className="ps-4 @min-[34rem]:ps-6"
              aria-sort={
                sort.by === "name"
                  ? sort.direction === 1
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              {sortControl("name", "작업")}
            </TableHead>
            <TableHead
              scope="col"
              className="w-19 px-1.5 @min-[34rem]:w-30 @min-[34rem]:px-3"
              aria-sort={
                sort.by === "date"
                  ? sort.direction === 1
                    ? "ascending"
                    : "descending"
                  : undefined
              }
            >
              {sortControl("date", "날짜")}
            </TableHead>
            <TableHead
              scope="col"
              className="hidden w-30 @min-[34rem]:table-cell"
            >
              담당자
            </TableHead>
            <TableHead
              scope="col"
              className="hidden w-26 @min-[34rem]:table-cell"
            >
              상태
            </TableHead>
            <TableHead scope="col" className="w-11">
              <span className="sr-only">상세</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((row) => (
            <Fragment key={row.id}>
              <TableRow>
                <TableCell className="ps-4 whitespace-normal @min-[34rem]:ps-6">
                  <span className="block text-xs font-medium text-muted-foreground tabular-nums">
                    {row.id}
                  </span>
                  <span className="font-medium wrap-anywhere">{row.name}</span>
                </TableCell>
                <TableCell className="text-[13px] text-muted-foreground tabular-nums">
                  {dateText.format(row.date)}
                </TableCell>
                <TableCell className="hidden whitespace-normal @min-[34rem]:table-cell">
                  {row.owner}
                </TableCell>
                <TableCell className="hidden @min-[34rem]:table-cell">
                  <Badge
                    variant={row.status === "완료" ? "secondary" : "outline"}
                  >
                    {row.status}
                  </Badge>
                </TableCell>
                <TableCell className="px-1">
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={row.name + " 상세"}
                    aria-expanded={expanded === row.id}
                    onClick={() =>
                      setExpanded(expanded === row.id ? undefined : row.id)
                    }
                  >
                    <ChevronDown
                      aria-hidden
                      className={expanded === row.id ? "rotate-180" : undefined}
                    />
                  </Button>
                </TableCell>
              </TableRow>
              {expanded === row.id && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="bg-muted/35 px-4 py-3 text-xs/5 wrap-anywhere whitespace-normal @min-[34rem]:px-6"
                  >
                    <p className="font-medium @min-[34rem]:hidden">
                      {row.owner} · {row.status}
                    </p>
                    <p className="text-muted-foreground">{row.description}</p>
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          ))}
          {!visible.length && (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-10 text-center whitespace-normal"
              >
                <ListFilter
                  aria-hidden
                  className="mx-auto mb-2 size-5 text-muted-foreground"
                />
                <p className="font-medium">이 기간에는 작업이 없어요.</p>
                {range?.from && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() => updateRange()}
                  >
                    전체 내역 보기
                  </Button>
                )}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 @min-[34rem]:px-6">
        <span className="text-xs text-muted-foreground tabular-nums">
          {filtered.length > 0 &&
            current * pageSize +
              1 +
              "–" +
              (current * pageSize + visible.length) +
              "번째 작업"}
        </span>
        <Pagination className="mx-0 w-auto items-center gap-1">
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            disabled={!current}
            aria-label="이전 페이지"
            onClick={() => {
              setPage(current - 1)
              setExpanded(undefined)
            }}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <span
            aria-live="polite"
            className="min-w-10 text-center text-xs tabular-nums"
          >
            {current + 1} / {pages}
          </span>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            disabled={current === pages - 1}
            aria-label="다음 페이지"
            onClick={() => {
              setPage(current + 1)
              setExpanded(undefined)
            }}
          >
            <ChevronRight aria-hidden />
          </Button>
        </Pagination>
      </div>
    </section>
  )
}
