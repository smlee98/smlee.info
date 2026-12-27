"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { Filter, Plus, RotateCcw, X } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { NumberField } from "@/components/ui/number-field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const fields = {
  visits: "페이지 조회",
  members: "가입자",
  leads: "문의",
} as const
const operators = { gte: "이상", lte: "이하", eq: "같음" } as const
type Field = keyof typeof fields
type Operator = keyof typeof operators
type Rule = { id: number; field: Field; operator: Operator; value: string }
type Condition = { field: Field; operator: Operator; value: number }
const first: Rule = { id: 0, field: "visits", operator: "gte", value: "100" }
const sampleRecords: readonly Record<Field, number>[] = [
  { visits: 71, members: 4, leads: 1 },
  { visits: 96, members: 12, leads: 5 },
  { visits: 130, members: 9, leads: 3 },
  { visits: 164, members: 15, leads: 5 },
  { visits: 225, members: 24, leads: 8 },
  { visits: 302, members: 29, leads: 16 },
]
function matches(
  record: Record<Field, number>,
  conditions: readonly Condition[]
) {
  return conditions.every(({ field, operator, value }) => {
    if (operator === "gte") return record[field] >= value
    if (operator === "lte") return record[field] <= value
    return record[field] === value
  })
}
export default function Example({
  onApply,
  records = onApply ? undefined : sampleRecords,
}: {
  onApply?: (conditions: Condition[]) => void | Promise<void>
  records?: readonly Record<Field, number>[]
} = {}) {
  const id = useId()
  const [rows, setRows] = useState<Rule[]>([first])
  const [applied, setApplied] = useState<Condition[]>()
  const [errors, setErrors] = useState<number[]>([])
  const [problem, setProblem] = useState("")
  const { pending, run } = useSingleRequest()
  const seq = useRef(1)
  const addButton = useRef<HTMLButtonElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const getInput = (key: number) =>
    form.current?.querySelector<HTMLInputElement>(
      '[id="' + id + "-" + key + '"]'
    )
  function change(key: number, draft: Partial<Rule>) {
    setRows(rows.map((row) => (row.id === key ? { ...row, ...draft } : row)))
    setErrors((list) => list.filter((n) => n !== key))
    setProblem("")
  }
  const invalid = rows.filter(
    ({ value }) => !/^\d+$/.test(value) || Number(value) > 100000
  )
  const values = rows.map(({ field, operator, value }) => ({
    field,
    operator,
    value: Number(value),
  }))
  const previewCount = invalid.length
    ? undefined
    : records?.filter((row) => matches(row, values)).length
  const appliedCount =
    applied && records?.filter((row) => matches(row, applied)).length
  async function apply(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    if (invalid.length) {
      setErrors(invalid.map((row) => row.id))
      getInput(invalid[0].id)?.focus()
      return
    }
    setErrors([])
    setProblem("")
    const result = await run(() => onApply?.(values))
    if (!result) return
    if (!result.ok) {
      setProblem("조건을 적용하지 못했어요. 다시 시도해 주세요.")
      return
    }
    setApplied(values)
    toast.success(values.length ? "조건을 적용했어요." : "필터를 해제했어요.")
  }
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="conditions"
      className="studio-block studio-block-padded max-w-[50rem]"
    >
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <span className="studio-block-icon grid">
          <Filter aria-hidden size={19} />
        </span>
        <div className="min-w-0">
          <h2
            id={id + "-title"}
            className="text-base/5 font-semibold tracking-tight break-keep"
          >
            활동 필터 편집
          </h2>
          <p className="mt-1 text-sm break-keep text-muted-foreground">
            조건을 모두 만족하는 기록만 남겨요.
          </p>
        </div>
      </header>
      <form
        ref={form}
        onSubmit={apply}
        noValidate
        className="grid min-w-0 gap-3"
      >
        <div className="grid min-w-0 gap-2">
          {rows.map((row, i) => (
            <div
              key={row.id}
              className="relative grid min-w-0 grid-cols-1 items-start gap-2 rounded-[14px] border border-border/65 bg-muted/35 p-2.5 @min-[20rem]:grid-cols-[minmax(0,1fr)_auto]"
            >
              <div className="grid min-w-0 grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-2 @min-[37rem]:grid-cols-[minmax(0,1fr)_minmax(5rem,0.6fr)_minmax(9rem,0.8fr)] @min-[37rem]:items-end">
                <label className="grid min-w-0 gap-1 text-xs font-medium text-muted-foreground">
                  지표
                  <Select
                    value={row.field}
                    disabled={pending}
                    onValueChange={(field) =>
                      change(row.id, { field: field as Field })
                    }
                  >
                    <SelectTrigger
                      className="w-full min-w-0 bg-card @max-[20rem]:gap-1 @max-[20rem]:px-1.5 @max-[20rem]:text-[12px] @max-[20rem]:[&_svg]:size-3"
                      aria-label={"조건 " + (i + 1) + " 지표"}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(fields).map(([key, label]) => (
                        <SelectItem value={key} key={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label className="grid min-w-0 gap-1 text-xs font-medium text-muted-foreground">
                  비교
                  <Select
                    value={row.operator}
                    disabled={pending}
                    onValueChange={(operator) =>
                      change(row.id, { operator: operator as Operator })
                    }
                  >
                    <SelectTrigger
                      className="w-full min-w-0 bg-card @max-[20rem]:gap-1 @max-[20rem]:px-1.5 @max-[20rem]:text-[12px] @max-[20rem]:[&_svg]:size-3"
                      aria-label={"조건 " + (i + 1) + " 비교"}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(operators).map(([key, label]) => (
                        <SelectItem value={key} key={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <NumberField
                  id={id + "-" + row.id}
                  min={0}
                  max={100000}
                  label="값"
                  aria-label={"조건 " + (i + 1) + " 값"}
                  className="col-span-full min-w-0 @min-[37rem]:col-span-1"
                  value={row.value}
                  readOnly={pending}
                  aria-invalid={errors.includes(row.id)}
                  aria-describedby={
                    errors.includes(row.id)
                      ? id + "-error-" + row.id
                      : undefined
                  }
                  onChange={(e) =>
                    change(row.id, { value: e.currentTarget.value })
                  }
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={i + 1 + "번 조건 삭제"}
                disabled={pending}
                className="self-end @max-[20rem]:absolute @max-[20rem]:end-0.5 @max-[20rem]:top-0 @max-[20rem]:size-7"
                onClick={() => {
                  setRows(rows.filter((r) => r.id !== row.id))
                  setProblem("")
                  setErrors(errors.filter((n) => n !== row.id))
                  requestAnimationFrame(() => {
                    const target = rows[i + 1] ?? rows[i - 1]
                    if (target) getInput(target.id)?.focus()
                    else addButton.current?.focus({ preventScroll: true })
                  })
                }}
              >
                <X aria-hidden />
              </Button>
              {errors.includes(row.id) && (
                <p
                  id={id + "-error-" + row.id}
                  role="alert"
                  className="col-span-full text-xs text-destructive"
                >
                  0부터 100,000 사이의 정수를 입력해 주세요.
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || rows.length >= 4}
            ref={addButton}
            onClick={() => {
              const next = seq.current++
              setRows([...rows, { ...first, id: next, value: "" }])
              requestAnimationFrame(() => getInput(next)?.focus())
            }}
          >
            <Plus aria-hidden />
            조건 추가
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums @max-[15rem]:hidden">
            {rows.length} / 4개
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ms-auto @max-[18rem]:gap-1 @max-[18rem]:px-1.5 @max-[18rem]:[&_svg]:size-3"
            disabled={pending}
            onClick={() => {
              setRows([first])
              setErrors([])
              setProblem("")
            }}
          >
            <RotateCcw aria-hidden />
            입력 초기화
          </Button>
        </div>
        {records && (
          <p
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/55 px-3 py-2.5 text-sm tabular-nums"
          >
            <span className="text-muted-foreground">미리보기</span>
            <span className="font-semibold">
              {previewCount == null
                ? "값을 입력해 주세요"
                : previewCount + "건 / 전체 " + records.length + "건"}
            </span>
          </p>
        )}
        {problem && (
          <p className="text-sm text-destructive" role="alert">
            {problem}
          </p>
        )}
        <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/65 pt-4">
          <div
            role="status"
            className="flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
          >
            {appliedCount !== undefined && (
              <span className="font-medium tabular-nums">
                적용 중 {appliedCount}건
              </span>
            )}
            {!applied
              ? records
                ? "현재 적용 · 전체 " + records.length + "건"
                : "적용한 조건이 없어요."
              : !applied.length
                ? "전체 기록을 표시해요."
                : applied.map(({ field, operator, value }, i) => (
                    <Badge key={i} variant="secondary">
                      {fields[field]} {value.toLocaleString("ko-KR")}{" "}
                      {operators[operator]}
                    </Badge>
                  ))}
          </div>
          <Button
            className="@max-[18rem]:w-full"
            type="submit"
            size="sm"
            loading={pending}
          >
            {rows.length ? "조건 적용" : "필터 해제"}
          </Button>
        </footer>
      </form>
    </section>
  )
}
