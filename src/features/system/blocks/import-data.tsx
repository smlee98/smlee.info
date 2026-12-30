"use client"

import { useId, useRef, useState } from "react"
import { ArrowRight, Check, FileSpreadsheet, MoveRight } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useStepFocus } from "@/hooks/use-step-focus"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropZone } from "@/components/ui/drop-zone"
import { Input } from "@/components/ui/input"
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

const sample =
  '제목,이메일,비고\n"디자인, 검토",seoa@example.com,다음 주\n활동 보고서,harin.example.com,담당자 확인\n출시 준비,jiwoo@example.com,완료'
const MAX_SIZE = 250_000
const MAX_RECORDS = 100

// Small RFC 4180-style reader: preserves quoted commas, newlines and escaped quotes.
function parseCSV(text: string) {
  const rows: string[][] = []
  let row: string[] = [],
    cell = "",
    mode: "plain" | "quoted" | "closed" = "plain"
  const push = () => {
    row.push(cell.trim())
    cell = ""
    mode = "plain"
  }
  const end = () => {
    push()
    if (row.some(Boolean)) rows.push(row)
    row = []
    if (rows.length > MAX_RECORDS + 1)
      throw Error("한 번에 최대 100행까지 가져올 수 있어요.")
  }
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n")
  for (let i = 0; i < source.length; i++) {
    const char = source[i]
    if (mode === "quoted") {
      if (char === '"') {
        if (source[i + 1] === '"') {
          cell += '"'
          i++
        } else mode = "closed"
      } else cell += char
    } else if (char === ",") push()
    else if (char === "\n") end()
    else if (char === '"' && mode === "plain" && !cell) mode = "quoted"
    else if (char === '"' || (mode === "closed" && char !== " "))
      throw Error("CSV의 따옴표를 확인해 주세요.")
    else if (mode === "plain") cell += char
  }
  if (mode === "quoted") throw Error("닫히지 않은 따옴표가 있어요.")
  if (row.length || cell || mode === "closed") end()
  return rows
}

const targets = [
  { key: "name", label: "작업 이름" },
  { key: "assignee", label: "담당자 이메일" },
] as const
type Mapping = Record<(typeof targets)[number]["key"], number>
export type ImportRow = { name: string; assignee: string }
type Parsed = { file: string; headers: string[]; rows: string[][] }
const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)

export default function Example({
  onImport,
}: { onImport?: (rows: ImportRow[]) => void | Promise<void> } = {}) {
  const id = useId()
  const { pending, run } = useSingleRequest()
  const headline = useRef<HTMLHeadingElement>(null)
  const [parsed, setParsed] = useState<Parsed>()
  const [mapping, setMapping] = useState<Mapping>({ name: -1, assignee: -1 })
  const [fixes, setFixes] = useState<Record<string, string>>({})
  const [done, setDone] = useState(0)
  const [error, setError] = useState("")
  const [page, setPage] = useState(0)
  const issue = useRef<HTMLInputElement>(null)
  useStepFocus(done ? "done" : parsed ? "mapping" : "file", headline)
  const duplicate = mapping.name >= 0 && mapping.name === mapping.assignee
  const missing = targets.filter(({ key }) => mapping[key] < 0)
  const mappingReady = !missing.length && !duplicate
  const rows = (parsed?.rows ?? []).map((cells, index) => ({
    name: fixes[index + "-name-" + mapping.name] ?? cells[mapping.name] ?? "",
    assignee:
      fixes[index + "-assignee-" + mapping.assignee] ??
      cells[mapping.assignee] ??
      "",
  }))
  const invalidRows = rows.flatMap((row, index) =>
    !row.name.trim() || !isEmail(row.assignee.trim()) ? [index] : []
  )
  const invalid = invalidRows.length
  const firstInvalid = invalidRows[0]
  const singlePage = 5
  const maxPage = Math.max(0, Math.ceil(rows.length / singlePage) - 1)
  const visible = rows.slice(page * singlePage, (page + 1) * singlePage)
  function load(text: string, file: string) {
    try {
      const [headers, ...data] = parseCSV(text)
      if (
        !headers ||
        headers.length < 2 ||
        headers.length > 24 ||
        headers.some((header) => !header || header.length > 80) ||
        new Set(headers).size !== headers.length
      )
        throw Error("서로 다른 이름을 가진 열이 2개 이상 24개 이하여야 해요.")
      if (!data.length || data.some((row) => row.length !== headers.length))
        throw Error("내용이 있고 모든 행의 열 수가 같아야 해요.")
      const find = (keys: string[]) =>
        headers.findIndex((header) => keys.includes(header.toLowerCase()))
      setMapping({
        name: find([
          "작업 이름",
          "작업",
          "이름",
          "작업명",
          "제목",
          "title",
          "name",
        ]),
        assignee: find([
          "담당자 이메일",
          "담당자",
          "이메일",
          "assignee",
          "email",
        ]),
      })
      setParsed({ file, headers, rows: data })
      setFixes({})
      setError("")
      setPage(0)
    } catch (error) {
      setError(error instanceof Error ? error.message : "파일을 읽지 못했어요.")
    }
  }
  async function read(files: File[]) {
    const file = files[0]
    if (pending || !file) return
    setError("")
    const result = await run(() => file.text())
    if (!result) return
    if (result.ok) load(result.value, file.name)
    else setError("파일을 읽지 못했어요. 다시 선택해 주세요.")
  }

  async function commit() {
    if (pending || !mappingReady || !rows.length) return
    if (invalid) {
      setPage(Math.floor(firstInvalid / singlePage))
      requestAnimationFrame(() => issue.current?.focus())
      return
    }
    setError("")
    const result = await run(() =>
      onImport?.(
        rows.map(({ name, assignee }) => ({
          name: name.trim(),
          assignee: assignee.trim(),
        }))
      )
    )
    if (!result) return
    if (result.ok) {
      setDone(rows.length)
    } else setError("가져오지 못했어요. 다시 시도해 주세요.")
  }
  return (
    <section
      data-block-preview="import-data"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[48rem] min-w-0 [&_button]:min-h-11 [&_input]:min-h-11"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/65 p-[clamp(1rem,4cqw,1.5rem)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">작업실 · CSV</p>
            <h2
              id={id}
              ref={headline}
              tabIndex={-1}
              className="text-base font-semibold tracking-tight outline-none"
            >
              데이터 가져오기
            </h2>
          </div>
        </div>
        {parsed && !done ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pending}
            onClick={() => {
              setParsed(undefined)
              setError("")
            }}
          >
            파일 바꾸기
          </Button>
        ) : null}
      </div>
      <div className="p-[clamp(1rem,4cqw,1.5rem)]">
        {done > 0 ? (
          <div className="grid justify-items-start gap-3 py-4">
            <Check
              aria-hidden
              className="size-6 text-emerald-700 dark:text-emerald-400"
            />
            <p role="status" className="font-semibold">
              {done}개 작업을 가져왔어요.
            </p>
            {!onImport && (
              <p className="text-sm text-muted-foreground">
                예제 화면에만 적용했어요. 서버에 파일을 보내지 않았어요.
              </p>
            )}
            <Button
              type="button"
              size="sm"
              variant="tertiary"
              onClick={() => {
                setDone(0)
                setParsed(undefined)
              }}
            >
              다시 체험하기
            </Button>
          </div>
        ) : !parsed ? (
          <div className="grid items-center gap-4 @min-[34rem]:grid-cols-[1fr_16rem] @min-[34rem]:gap-8">
            <div>
              <h3 className="font-semibold">CSV에서 작업 목록 만들기</h3>
              <p className="mt-1 text-sm/6 break-keep text-muted-foreground">
                파일의 열을 작업 이름과 담당자 이메일에 연결해요. 잘못된 값은
                가져오기 전에 바꿀 수 있어요.
              </p>
              <Button
                type="button"
                variant="tertiary"
                size="sm"
                className="mt-3"
                disabled={pending}
                onClick={() => load(sample, "작업 목록 예시.csv")}
              >
                예시 파일 사용 <ArrowRight aria-hidden />
              </Button>
            </div>
            <DropZone
              accept={[".csv"]}
              maxSize={MAX_SIZE}
              disabled={pending}
              onFiles={read}
              description="CSV · 250KB · 최대 100행"
            />
          </div>
        ) : (
          <>
            <p className="mb-3 flex flex-wrap items-center gap-1.5 text-sm font-medium wrap-anywhere">
              <FileSpreadsheet aria-hidden size={15} />
              <span className="min-w-0">{parsed.file}</span>
              <Badge variant="secondary">{rows.length}행</Badge>
            </p>
            <div className="mb-5 grid gap-4 @min-[34rem]:grid-cols-2">
              {targets.map(({ key, label }) => (
                <div
                  key={key}
                  className="grid min-w-0 grid-cols-[1fr_auto] items-center gap-2 rounded-xl bg-muted/50 p-2.5"
                >
                  <span className="min-w-0 text-[13px] font-semibold wrap-anywhere">
                    {label}{" "}
                    <MoveRight
                      aria-hidden
                      className="ms-1 inline size-3 text-muted-foreground"
                    />
                  </span>
                  <Select
                    disabled={pending}
                    value={String(mapping[key])}
                    onValueChange={(value) => {
                      setMapping((previous) => ({
                        ...previous,
                        [key]: Number(value),
                      }))
                      setError("")
                      setPage(0)
                    }}
                  >
                    <SelectTrigger
                      aria-label={label + "에 연결할 열"}
                      aria-invalid={duplicate || mapping[key] < 0}
                      aria-describedby={
                        duplicate || mapping[key] < 0
                          ? id + "-mapping-issue"
                          : undefined
                      }
                      className="max-w-32"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-w-52">
                      <SelectItem value="-1">열 선택</SelectItem>
                      {parsed.headers.map((header, index) => (
                        <SelectItem key={index} value={String(index)}>
                          {header}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {mapping[key] >= 0 && (
                    <span className="col-span-2 min-w-0 truncate text-xs text-muted-foreground">
                      첫 행 · {parsed.rows[0][mapping[key]] || "빈 값"}
                    </span>
                  )}
                </div>
              ))}
            </div>
            {mappingReady ? (
              <>
                <div className="mb-4 grid gap-1 border-l-2 border-primary ps-3">
                  <p className="text-sm text-muted-foreground">
                    가져올 첫 작업
                  </p>
                  <p className="text-[17px] font-medium wrap-anywhere">
                    {rows[0]?.name} · {rows[0]?.assignee}
                  </p>
                </div>
                <div className="border-y border-border/70">
                  <Table className="table-fixed @max-[24rem]:block">
                    <TableHeader className="@max-[24rem]:sr-only">
                      <TableRow className="bg-muted/45">
                        <TableHead className="w-8">행</TableHead>
                        <TableHead>작업 이름</TableHead>
                        <TableHead className="w-[53%]">담당자 이메일</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="@max-[24rem]:block">
                      {visible.map((row, offset) => {
                        const index = page * singlePage + offset
                        return (
                          <TableRow
                            key={index}
                            className="@max-[24rem]:grid @max-[24rem]:gap-2 @max-[24rem]:p-2.5"
                          >
                            <TableCell className="text-xs text-muted-foreground tabular-nums @max-[24rem]:p-0">
                              <span className="hidden font-medium @max-[24rem]:inline">
                                행{" "}
                              </span>
                              {index + 1}
                            </TableCell>
                            {targets.map(({ key, label }) => {
                              const invalidValue =
                                key === "name"
                                  ? !row.name.trim()
                                  : !isEmail(row.assignee.trim())
                              const firstIssue =
                                invalidValue &&
                                firstInvalid === index &&
                                (key === "name" || !!row.name.trim())
                              return (
                                <TableCell
                                  key={key}
                                  className="min-w-0 px-1.5 @max-[24rem]:p-0"
                                >
                                  <span
                                    aria-hidden
                                    className="mb-1 hidden text-xs text-muted-foreground @max-[24rem]:block"
                                  >
                                    {label}
                                  </span>
                                  <Input
                                    aria-label={index + 1 + "행 " + label}
                                    aria-describedby={
                                      invalidValue
                                        ? id + "-" + index + "-" + key
                                        : undefined
                                    }
                                    ref={firstIssue ? issue : undefined}
                                    aria-invalid={invalidValue}
                                    type={key === "name" ? "text" : "email"}
                                    title={
                                      invalidValue
                                        ? key === "name"
                                          ? "작업 이름을 입력해 주세요."
                                          : "이메일 주소를 확인해 주세요."
                                        : row[key]
                                    }
                                    className="h-8 px-1.5 text-[13px]"
                                    maxLength={254}
                                    readOnly={pending}
                                    value={row[key]}
                                    onChange={(event) => {
                                      setFixes((previous) => ({
                                        ...previous,
                                        [index +
                                        "-" +
                                        key +
                                        "-" +
                                        mapping[key]]: event.target.value,
                                      }))
                                      setError("")
                                    }}
                                  />
                                  {invalidValue && (
                                    <p
                                      id={id + "-" + index + "-" + key}
                                      className="mt-1 text-xs/5 break-keep text-[var(--ui-error-text,var(--destructive))]"
                                    >
                                      {key === "name"
                                        ? "작업 이름을 입력해 주세요."
                                        : "name@example.com처럼 입력해 주세요."}
                                    </p>
                                  )}
                                </TableCell>
                              )
                            })}
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                  {maxPage > 0 && (
                    <div className="flex flex-wrap justify-end gap-1 px-2 py-2">
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        disabled={page === 0}
                        onClick={() => setPage(page - 1)}
                      >
                        이전
                      </Button>
                      <span className="min-w-10 py-1 text-center text-xs">
                        {page + 1} / {maxPage + 1}
                      </span>
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        disabled={page === maxPage}
                        onClick={() => setPage(page + 1)}
                      >
                        다음
                      </Button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <p
                id={id + "-mapping-issue"}
                role="status"
                className="text-sm break-keep text-[var(--ui-error-text,var(--destructive))]"
              >
                {duplicate
                  ? "두 항목에 서로 다른 열을 연결해 주세요."
                  : missing.map((t) => t.label).join(" · ") +
                    "에 연결할 열을 선택해 주세요."}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <p role="status" className="text-xs text-muted-foreground">
                {mappingReady
                  ? invalid
                    ? invalid + "개 행을 확인해 주세요."
                    : "모든 행을 확인했어요."
                  : ""}
              </p>
              <Button
                type="button"
                size="sm"
                disabled={!mappingReady}
                loading={pending}
                onClick={commit}
              >
                {!mappingReady
                  ? "열 연결 필요"
                  : invalid
                    ? "확인할 값으로 이동"
                    : rows.length + "개 가져오기"}
              </Button>
            </div>
          </>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </section>
  )
}
