"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import {
  Bookmark,
  Check,
  ListFilter,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { NumberField } from "@/components/ui/number-field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const fields = {
  visits: "페이지 조회",
  members: "가입자",
  leads: "문의",
} as const
const operators = { gte: "이상", lte: "이하", eq: "같음" } as const
type Field = keyof typeof fields
type Operator = keyof typeof operators
type Rule = { id: number; field: Field; operator: Operator; value: string }
type RuleCondition = { field: Field; operator: Operator; value: number }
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
  conditions: readonly RuleCondition[]
) {
  return conditions.every(({ field, operator, value }) => {
    if (operator === "gte") return record[field] >= value
    if (operator === "lte") return record[field] <= value
    return record[field] === value
  })
}
export default function Example({
  onApply,
  entry,
  onPreset,
  records = onApply ? undefined : sampleRecords,
}: {
  entry?: "saved-filters"
  onPreset?: (selection: readonly Condition[]) => void
  onApply?: (conditions: RuleCondition[]) => void | Promise<void>
  records?: readonly Record<Field, number>[]
} = {}) {
  const id = useId()
  const [taskConditions, setTaskConditions] = useState<Condition[]>(
    entry ? initial[0].conditions : []
  )
  const [saved, setSaved] = useState<{ name: string; rows: Rule[] }[]>([
    { name: "조회 100회 이상", rows: [first] },
    {
      name: "가입 10명 이상",
      rows: [{ ...first, field: "members", value: "10" }],
    },
  ])
  const [current, setCurrent] = useState(saved[0])
  const [name, setName] = useState("")
  const [rows, setRows] = useState<Rule[]>([first])
  const [applied, setApplied] = useState<RuleCondition[]>()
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
      data-block-preview={entry ?? "conditions"}
      className="mx-auto w-full max-w-[42rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <header className="mb-4 flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <h2
            id={id + "-title"}
            className="text-xl/7 font-semibold tracking-tight break-keep"
          >
            기록 필터
          </h2>
          <p className="mt-1 text-sm break-keep text-muted-foreground">
            조건을 모두 만족하는 기록만 남겨요.
          </p>
        </div>
      </header>
      <div className="mb-5 grid gap-3">
        <div className="flex flex-wrap gap-1">
          {saved.map((p) => (
            <Button
              key={p.name}
              variant={current === p ? "secondary" : "ghost"}
              aria-pressed={current === p}
              disabled={pending}
              onClick={() => {
                setCurrent(p)
                setRows(p.rows)
                setErrors([])
                setProblem("")
              }}
            >
              {p.name}
            </Button>
          ))}
        </div>
        <div
          className="flex items-baseline justify-between gap-4 border-y border-border py-4"
          aria-live="polite"
        >
          <p className="text-[17px]/7 font-medium">
            {rows.length
              ? rows
                  .map(
                    (r) =>
                      fields[r.field] +
                      " " +
                      (r.value || "…") +
                      " " +
                      operators[r.operator]
                  )
                  .join("이고 ") + "인 기록"
              : "모든 기록"}
          </p>
          <strong className="shrink-0 text-3xl text-primary tabular-nums">
            {previewCount ?? "–"}
            <span className="text-sm">건</span>
          </strong>
        </div>
      </div>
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
              className="relative grid min-w-0 grid-cols-1 items-start gap-2 border-b border-border/65 py-3 @min-[20rem]:grid-cols-[minmax(0,1fr)_auto]"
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
                className="self-end @max-[20rem]:justify-self-end"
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
        <div className="flex flex-wrap items-center gap-2">
          <input
            aria-label="필터 이름"
            placeholder="필터 이름"
            className="min-w-0 grow rounded-xl bg-muted px-3 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={pending}
          />
          <Button
            type="button"
            variant="secondary"
            disabled={
              pending ||
              !name.trim() ||
              invalid.length > 0 ||
              saved.some((p) => p.name === name.trim())
            }
            onClick={() => {
              const next = { name: name.trim(), rows }
              setSaved([...saved, next])
              setCurrent(next)
              setName("")
            }}
          >
            저장
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={pending || current.rows === rows}
            onClick={() => {
              setRows(current.rows)
              setErrors([])
              setProblem("")
            }}
          >
            저장한 조건으로 되돌리기
          </Button>
        </div>
        {records && (
          <p
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 text-sm tabular-nums"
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
      {!onApply && (
        <TaskConditions
          onApply={onPreset}
          applied={taskConditions}
          setApplied={setTaskConditions}
        />
      )}
    </section>
  )
}
const filters = {
  mine: "내 작업",
  open: "진행 중",
  recent: "최근 7일",
  unassigned: "담당자 없음",
} as const
export type Condition = keyof typeof filters
type Preset = { name: string; conditions: Condition[] }
const conditions = Object.keys(filters) as Condition[]
const initial: Preset[] = [
  { name: "최근 7일 내 작업", conditions: ["mine", "recent"] },
  { name: "담당자 정하기", conditions: ["unassigned", "open"] },
]

const sample: { title: string; matches: Condition[] }[] = [
  { title: "주간 보고서", matches: ["mine", "recent", "open"] },
  { title: "회의록 정리", matches: ["mine", "recent"] },
  { title: "안내 문구 검토", matches: ["open", "unassigned", "recent"] },
  { title: "작업실 이전", matches: ["unassigned", "open"] },
]
export function matchingTasks<T extends { matches: readonly Condition[] }>(
  tasks: readonly T[],
  conditions: readonly Condition[]
) {
  return tasks.filter((task) =>
    conditions.every((key) => task.matches.includes(key))
  )
}
function TaskConditions({
  onApply,
  applied,
  setApplied,
}: {
  onApply?: (selection: readonly Condition[]) => void
  applied: Condition[]
  setApplied: (selection: Condition[]) => void
}) {
  const id = useId()
  const [presets, setPresets] = useState(initial)

  const [draft, setDraft] = useState<Condition[]>([])
  const [name, setName] = useState("")
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const [presetName, setPresetName] = useState<string | undefined>(
    initial[0].name
  )
  const results = matchingTasks(sample, applied)
  const [removed, setRemoved] = useState<{ preset: Preset; index: number }>()
  const nameRef = useRef<HTMLInputElement>(null)
  const conditionButtons = useRef<
    Partial<Record<Condition, HTMLButtonElement | null>>
  >({})
  const editTrigger = useRef<HTMLButtonElement>(null)
  const undo = useRef<HTMLButtonElement>(null)
  function apply(selection: Condition[], message: string, preset?: string) {
    setApplied(selection)
    setPresetName(preset)
    onApply?.(selection)
    toast.success(message)
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleaned = name.trim()
    if (
      !cleaned ||
      presets.some((p) => p.name.toLowerCase() === cleaned.toLowerCase())
    ) {
      setError(
        cleaned ? "이미 저장한 이름이에요." : "필터 이름을 입력해 주세요."
      )
      nameRef.current?.focus()
      return
    }
    if (!draft.length) {
      setError("조건을 하나 이상 선택해 주세요.")
      return
    }
    setPresets((previous) => [
      ...previous,
      { name: cleaned, conditions: draft },
    ])
    setRemoved(undefined)
    apply(draft, cleaned + " 필터를 저장했어요.", cleaned)
    setOpen(false)
  }

  return (
    <section aria-labelledby={id} className="mt-4 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="text-lg font-semibold tracking-tight">
          작업 조건
        </h2>
        <Sheet
          open={open}
          onOpenChange={(value) => {
            setOpen(value)
            if (value) {
              setDraft(applied)
              setName("")
              setError("")
            }
          }}
        >
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="tertiary"
              size="sm"
              ref={editTrigger}
            >
              <ListFilter aria-hidden />
              조건 편집
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(100%,23rem)]">
            <SheetHeader className="pe-14">
              <SheetTitle>필터 조건</SheetTitle>
              <SheetDescription>
                {onApply
                  ? "적용하기 전에는 현재 조건이 바뀌지 않아요."
                  : "이 조건에 맞는 작업은 " +
                    matchingTasks(sample, draft).length +
                    "건이에요."}
              </SheetDescription>
            </SheetHeader>
            <form className="grid min-w-0 gap-4 px-4 pb-4" onSubmit={save}>
              <fieldset className="grid gap-1">
                <legend className="pb-2 text-xs font-medium text-muted-foreground">
                  모든 조건을 충족하는 작업만 보여요.
                </legend>
                {conditions.map((key) => (
                  <label
                    key={key}
                    className="flex min-h-10 cursor-pointer items-center gap-3 rounded-xl border border-border/65 px-3"
                  >
                    <Checkbox
                      checked={draft.includes(key)}
                      onCheckedChange={(selected) => {
                        setDraft((previous) =>
                          selected === true
                            ? [...previous, key]
                            : previous.filter((value) => value !== key)
                        )
                        setError("")
                      }}
                    />
                    {filters[key]}
                  </label>
                ))}
              </fieldset>
              <label
                htmlFor={id + "-name"}
                className="grid gap-1.5 text-sm font-medium"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  필터 이름
                  <span
                    id={id + "-name-help"}
                    aria-hidden="true"
                    className="text-xs font-normal text-muted-foreground"
                  >
                    저장할 때만 필요해요.
                  </span>
                </span>
                <Input
                  aria-describedby={id + "-name-help"}
                  id={id + "-name"}
                  maxLength={30}
                  ref={nameRef}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setError("")
                  }}
                  placeholder="예: 마감 전 검토"
                />
              </label>
              {error && (
                <p role="alert" className="text-xs text-destructive">
                  {error}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                >
                  취소
                </Button>
                <Button
                  type="button"
                  variant="tertiary"
                  onClick={() => {
                    apply(draft, "조건을 적용했어요.")
                    setOpen(false)
                  }}
                >
                  적용만 하기
                </Button>
                <Button type="submit" className="col-span-2">
                  저장하고 적용
                </Button>
              </div>
            </form>
          </SheetContent>
        </Sheet>
      </div>
      <div className="mt-4 border-b border-border pb-3">
        <p className="mb-2 text-[13px] font-medium text-muted-foreground">
          적용 중인 조건
        </p>
        <div className="flex flex-wrap gap-1.5">
          {applied.length ? (
            applied.map((key, index) => (
              <Badge
                key={key}
                variant="secondary"
                className="gap-1 rounded-full py-0 ps-2.5 pe-0.5"
              >
                {filters[key]}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  ref={(node) => {
                    conditionButtons.current[key] = node
                  }}
                  aria-label={filters[key] + " 조건 해제"}
                  onClick={(event) => {
                    if (document.activeElement === event.currentTarget) {
                      const neighbor = applied[index + 1] ?? applied[index - 1]
                      const next =
                        conditionButtons.current[neighbor] ??
                        editTrigger.current
                      next?.focus({ preventScroll: true })
                    }
                    apply(
                      applied.filter((value) => value !== key),
                      filters[key] + " 조건을 해제했어요."
                    )
                  }}
                >
                  <X aria-hidden />
                </Button>
              </Badge>
            ))
          ) : (
            <span className="text-sm">선택된 조건이 없어요.</span>
          )}
        </div>
      </div>
      {!onApply && (
        <table className="mt-3 w-full text-start text-[15px]">
          <caption className="pb-1 text-start text-xs font-medium text-muted-foreground">
            조건에 맞는 작업 {results.length}건
          </caption>
          <tbody>
            {results.map((task) => (
              <tr key={task.title}>
                <th scope="row" className="py-1 text-start font-medium">
                  {task.title}
                </th>
                <td className="py-1 text-end text-xs text-muted-foreground">
                  {task.matches.includes("unassigned")
                    ? "담당자 없음"
                    : task.matches.includes("open")
                      ? "진행 중"
                      : "완료"}
                </td>
              </tr>
            ))}
            {!results.length && (
              <tr>
                <td className="py-2 text-muted-foreground">
                  조건을 하나씩 해제해 보세요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
      {presets.length ? (
        <ul aria-label="저장 목록" className="mt-2 divide-y divide-border/70">
          {presets.map((preset, index) => {
            const active = presetName === preset.name
            return (
              <li key={preset.name} className="flex items-center gap-1 py-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-pressed={active}
                  className="min-h-10 min-w-0 flex-1 justify-start px-2 [&>span]:min-w-0"
                  onClick={() =>
                    apply(
                      preset.conditions,
                      preset.name + " 필터를 적용했어요.",
                      preset.name
                    )
                  }
                >
                  {active ? (
                    <Check
                      aria-hidden
                      className="size-3.5 shrink-0 text-primary"
                    />
                  ) : (
                    <Bookmark
                      aria-hidden
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                  )}
                  <span className="text-start wrap-anywhere whitespace-normal">
                    {preset.name}
                  </span>
                </Button>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label={preset.name + " 삭제"}
                  onClick={() => {
                    setPresets((previous) =>
                      previous.filter((value) => value.name !== preset.name)
                    )
                    setRemoved({ preset, index })
                    toast.success(preset.name + " 필터를 삭제했어요.")
                    requestAnimationFrame(() =>
                      undo.current?.focus({ preventScroll: true })
                    )
                  }}
                >
                  <Trash2 aria-hidden />
                </Button>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="py-4 text-xs text-muted-foreground">
          저장한 필터가 없어요.
        </p>
      )}
      {removed && (
        <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
          <span className="flex-1 wrap-anywhere">
            삭제한 필터 · {removed.preset.name}
          </span>
          <Button
            type="button"
            size="xs"
            variant="tertiary"
            ref={undo}
            onClick={() => {
              setPresets((previous) =>
                previous.toSpliced(removed.index, 0, removed.preset)
              )
              setRemoved(undefined)
              toast.success("삭제를 되돌렸어요.")
              requestAnimationFrame(() =>
                editTrigger.current?.focus({ preventScroll: true })
              )
            }}
          >
            되돌리기
          </Button>
        </div>
      )}
    </section>
  )
}
