"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { Bookmark, Check, ListFilter, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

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
export default function Example({
  onApply,
}: { onApply?: (selection: readonly Condition[]) => void } = {}) {
  const id = useId()
  const [presets, setPresets] = useState(initial)
  const [applied, setApplied] = useState<Condition[]>(initial[0].conditions)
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
    <section
      data-block-preview="saved-filters"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={id} className="text-base font-semibold tracking-tight">
          저장한 필터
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
                필터 이름
                <Input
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
      <div className="mt-4 rounded-2xl bg-muted/55 p-3">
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
        <table className="mt-3 w-full text-start text-[13px]">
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
