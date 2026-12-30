"use client"

import { Fragment, useId, useRef, useState, type FormEvent } from "react"
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  ListFilter,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { DateRange } from "@/components/ui/calendar"
import { DateRangePicker } from "@/components/ui/date-picker"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropZone } from "@/components/ui/drop-zone"
import { Input } from "@/components/ui/input"
import { Pagination } from "@/components/ui/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const titleLimit = 80
const examples = ["배포 전 체크리스트", "12월 회의 메모"]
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

export function EmptyLibrary() {
  return <RecordWorkspace records={[]} emptyStart />
}
export function Library(props: { records?: readonly WorkRecord[] } = {}) {
  return <RecordWorkspace {...props} />
}
function RecordWorkspace({
  records: initial = sample,
  emptyStart,
}: {
  records?: readonly WorkRecord[]
  emptyStart?: boolean
}) {
  const id = useId()
  const [range, setRange] = useState<DateRange>()
  const [sort, setSort] = useState<Sort>({ by: "date", direction: -1 })
  const [page, setPage] = useState(0)
  const [expanded, setExpanded] = useState<string>()
  const [created, setCreated] = useState<WorkRecord[]>([])
  const [query, setQuery] = useState("")
  const records = [...created, ...initial]
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [invalid, setInvalid] = useState(false)
  const serial = useRef(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const added = useRef(false)

  function add(titles: string[], source: string) {
    const rows = titles.map((title) => ({
      id: id + "new" + ++serial.current,
      name: title,
      owner: "나",
      status: "진행 중" as const,
      date: new Date(),
      description: source,
    }))
    setCreated((old) => [...rows, ...old])
    setQuery("")
    setRange(undefined)
    setPage(0)
    setSort({ by: "date", direction: -1 })
    setExpanded(rows[0]?.id)
    toast.success(
      titles.length > 1 ? "예제 자료를 추가했어요." : "자료를 추가했어요."
    )
  }
  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const title = name.trim()
    if (!title) {
      setInvalid(true)
      input.current?.focus()
      return
    }
    add([title], "직접 추가")
    added.current = true
    setOpen(false)
  }

  function remove(key: string) {
    setCreated((old) => old.filter((row) => row.id !== key))
    setExpanded(undefined)
    heading.current?.focus({ preventScroll: true })
    toast.success("자료를 삭제했어요.")
  }
  const importFiles = (
    <details className="group rounded-2xl bg-muted/45">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-2xl px-3 py-3 text-[13px] font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
        파일에서 가져오기{" "}
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden
        />
      </summary>
      <div className="px-3 pb-3 [&_label]:text-center [&_label]:break-keep">
        <DropZone
          accept={[".txt", ".md"]}
          maxSize={1_000_000}
          description="TXT·MD 1MB 이하 · 파일 이름만 추가해요."
          onFiles={([file]) => {
            if (!file) return
            heading.current?.focus({ preventScroll: true })
            add([file.name.slice(0, titleLimit)], "파일에서 추가")
          }}
        />
      </div>
    </details>
  )

  const filtered = records
    .filter((row) =>
      row.name.toLowerCase().includes(query.trim().toLowerCase())
    )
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
      data-block-preview={emptyStart ? "first-record" : "records"}
      aria-labelledby={id}
      className="@container mx-auto grid w-full max-w-[55rem] min-w-0 gap-4 text-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id={id}
          ref={heading}
          tabIndex={-1}
          className="flex items-center gap-2 text-[22px] font-bold tracking-tight outline-none"
        >
          내 자료{" "}
          <span className="text-base font-medium text-muted-foreground tabular-nums">
            {records.length}
          </span>
        </h2>
        <Dialog
          open={open}
          onOpenChange={(next) => {
            if (next) {
              setInvalid(false)
              setName("")
              added.current = false
            }
            setOpen(next)
          }}
        >
          <DialogTrigger asChild>
            <Button type="button" className="h-11 rounded-xl">
              <Plus aria-hidden />새 자료 만들기
            </Button>
          </DialogTrigger>
          <DialogContent
            className="sm:max-w-sm"
            onCloseAutoFocus={(event) => {
              if (added.current) {
                event.preventDefault()
                heading.current?.focus({ preventScroll: true })
              }
            }}
          >
            <div className="space-y-1.5 pe-6">
              <DialogTitle>새 자료 만들기</DialogTitle>
              <DialogDescription>
                목록에 표시할 이름을 정해 주세요.
              </DialogDescription>
            </div>
            <form noValidate onSubmit={create} className="grid gap-3">
              <label htmlFor={id + "-name"} className="text-[13px] font-medium">
                자료 이름
              </label>
              <Input
                ref={input}
                id={id + "-name"}
                value={name}
                maxLength={titleLimit}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? id + "-error" : undefined}
                onChange={(e) => {
                  setName(e.target.value)
                  setInvalid(false)
                }}
                placeholder="예: 이번 주 회의 메모"
              />
              {invalid && (
                <p
                  role="alert"
                  id={id + "-error"}
                  className="text-xs text-red-700 dark:text-red-300"
                >
                  자료 이름을 입력해 주세요.
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <DialogClose asChild>
                  <Button variant="tertiary" size="sm" type="button">
                    취소
                  </Button>
                </DialogClose>
                <Button size="sm" type="submit">
                  만들기
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </header>
      {records.length === 0 ? (
        <div className="grid justify-items-center gap-2 rounded-[20px] bg-card px-3 py-10 text-center">
          <FolderPlus
            size={36}
            strokeWidth={1.5}
            className="mb-3 text-(--ui-secondary-fg,var(--foreground))"
            aria-hidden
          />
          <p className="text-lg font-semibold">아직 자료가 없어요</p>
          <p className="mb-2 text-muted-foreground">
            새로 만들거나 파일을 가져오세요.
          </p>
          <Button variant="secondary" onClick={() => add(examples, "예제")}>
            예제 불러오기
          </Button>
        </div>
      ) : (
        <>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <label className="flex h-11 min-w-0 flex-1 basis-40 items-center gap-2 rounded-xl bg-card px-3 ring-1 ring-border focus-within:ring-ring">
              <Search
                size={16}
                aria-hidden
                className="shrink-0 text-muted-foreground"
              />
              <input
                type="search"
                placeholder="자료 이름 검색"
                aria-label="자료 이름 검색"
                className="min-w-0 flex-1 outline-none"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(0)
                }}
              />
            </label>
            <span role="status" className="text-muted-foreground tabular-nums">
              {filtered.length}건
            </span>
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
          <div className="min-w-0 overflow-hidden rounded-2xl bg-card">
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
                        <span className="font-medium wrap-anywhere">
                          {row.name}
                        </span>
                      </TableCell>
                      <TableCell className="text-[13px] text-muted-foreground tabular-nums">
                        {dateText.format(row.date)}
                      </TableCell>
                      <TableCell className="hidden whitespace-normal @min-[34rem]:table-cell">
                        {row.owner}
                      </TableCell>
                      <TableCell className="hidden @min-[34rem]:table-cell">
                        <Badge
                          variant={
                            row.status === "완료" ? "secondary" : "outline"
                          }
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
                            setExpanded(
                              expanded === row.id ? undefined : row.id
                            )
                          }
                        >
                          <ChevronDown
                            aria-hidden
                            className={
                              expanded === row.id ? "rotate-180" : undefined
                            }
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
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-muted-foreground">
                              {row.description}
                            </p>
                            {created.includes(row) && (
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                aria-label={row.name + " 삭제"}
                                onClick={() => remove(row.id)}
                              >
                                <Trash2 aria-hidden />
                              </Button>
                            )}
                          </div>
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
                      <p className="font-medium">
                        {query
                          ? "검색 결과가 없어요."
                          : "이 기간에는 작업이 없어요."}
                      </p>
                      {(query || range?.from) && (
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          onClick={() => {
                            setQuery("")
                            updateRange()
                          }}
                        >
                          전체 내역 보기
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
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
        </>
      )}
      {importFiles}
    </section>
  )
}
