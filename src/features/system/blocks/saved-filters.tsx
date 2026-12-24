"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { Bookmark, Check, ListFilter, Trash2, X } from "lucide-react"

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
type Condition = keyof typeof filters
type Preset = { name: string; conditions: Condition[] }
const conditions = Object.keys(filters) as Condition[]
const initial: Preset[] = [
  { name: "이번 주 내 작업", conditions: ["mine", "recent"] },
  { name: "담당자 정하기", conditions: ["unassigned", "open"] },
]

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
  const [notice, setNotice] = useState("")
  const [removed, setRemoved] = useState<Preset>()
  const nameRef = useRef<HTMLInputElement>(null)
  const editTrigger = useRef<HTMLButtonElement>(null)
  const undo = useRef<HTMLButtonElement>(null)
  function apply(selection: Condition[], message: string) {
    setApplied(selection)
    setNotice(message)
    onApply?.(selection)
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
    apply(draft, cleaned + " 필터를 저장했어요.")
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
                조건을 조합하고 자주 쓰는 필터로 저장해요.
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
              <div className="flex flex-wrap justify-end gap-2">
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
                <Button type="submit">저장하고 적용</Button>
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
            applied.map((key) => (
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
                  aria-label={filters[key] + " 조건 해제"}
                  onClick={() =>
                    apply(
                      applied.filter((value) => value !== key),
                      filters[key] + " 조건을 해제했어요."
                    )
                  }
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
      {presets.length ? (
        <ul aria-label="저장 목록" className="mt-2 divide-y divide-border/70">
          {presets.map((preset) => {
            const active =
              applied.length === preset.conditions.length &&
              preset.conditions.every((value) => applied.includes(value))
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
                      preset.name + " 필터를 적용했어요."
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
                    setRemoved(preset)
                    setNotice(preset.name + " 필터를 삭제했어요.")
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
      <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <span role="status" className="flex-1 wrap-anywhere">
          {notice || "저장한 조건을 다시 불러올 수 있어요."}
        </span>
        {removed && (
          <Button
            type="button"
            size="xs"
            variant="tertiary"
            ref={undo}
            onClick={() => {
              setPresets((previous) => [...previous, removed])
              setRemoved(undefined)
              setNotice("삭제를 되돌렸어요.")
              requestAnimationFrame(() =>
                editTrigger.current?.focus({ preventScroll: true })
              )
            }}
          >
            되돌리기
          </Button>
        )}
      </div>
    </section>
  )
}
