"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { Check, Flag, Pencil } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Button } from "@/components/ui/button"
import { NumberField } from "@/components/ui/number-field"
import { NumberValue } from "@/components/ui/number-value"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Meter } from "@/components/ui/progress"
import { Slider } from "@/components/sml/slider"

const format = new Intl.NumberFormat("ko-KR")
type Props = {
  initialGoal?: number
  weeks?: readonly number[]
  onSave?: (goal: number) => void | Promise<void>
}

export default function Example({
  initialGoal = 1200,
  weeks = [184, 218, 305, 267],
  onSave,
}: Props = {}) {
  const id = useId()
  const [goal, setGoal] = useState(initialGoal > 0 ? initialGoal : 1200)
  const [draft, edit] = useState(String(goal))
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")
  const { pending: saving, run } = useSingleRequest()
  const input = useRef<HTMLInputElement>(null)
  const current = weeks.reduce((sum, value) => sum + value, 0)
  const peak = Math.max(1, ...weeks)
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const next = Number(draft)
    if (!Number.isInteger(next) || next <= 0 || next > 999999) {
      setError("1부터 999,999 사이의 정수를 입력해 주세요.")
      input.current?.focus()
      return
    }
    setError("")
    const result = await run(() => onSave?.(next))
    if (!result) return
    if (!result.ok) {
      setError("목표를 저장하지 못했어요. 다시 시도해 주세요.")
      input.current?.focus()
      return
    }
    setGoal(next)
    setOpen(false)
    toast.success("가입 목표를 저장했어요.")
  }
  return (
    <section
      className="mx-auto w-full max-w-[32rem] min-w-0 py-4 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
      data-block-preview="goal"
      aria-labelledby={id}
    >
      <header className="flex items-center justify-between gap-2">
        <h3 id={id} className="text-xl font-semibold tracking-tight">
          월간 신규 가입
        </h3>
        <Popover
          open={open}
          onOpenChange={(next) => {
            if (!saving) {
              setOpen(next)
              edit(String(goal))
              setError("")
            }
          }}
        >
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon-sm"
              variant="tertiary"
              aria-label="가입 목표 수정"
            >
              <Pencil aria-hidden className="size-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            collisionPadding={12}
            aria-label="가입 목표 수정"
            className="w-68 rounded-2xl"
            onOpenAutoFocus={(e) => {
              e.preventDefault()
              input.current?.select()
            }}
          >
            <form onSubmit={save} noValidate className="grid min-w-0 gap-3">
              <p className="text-xs text-muted-foreground tabular-nums">
                현재 가입자 {format.format(current)}명
              </p>
              <NumberField
                ref={input}
                label="한 달 가입 목표(명)"
                min={1}
                max={999999}
                required
                readOnly={saving}
                value={draft}
                onChange={(e) => {
                  edit(e.currentTarget.value)
                  setError("")
                }}
                aria-invalid={!!error}
                aria-describedby={error ? id + "-error" : undefined}
              />
              {error && (
                <p
                  id={id + "-error"}
                  role="alert"
                  className="text-xs break-keep text-destructive"
                >
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => {
                    edit(String(goal))
                    setError("")
                    setOpen(false)
                  }}
                >
                  취소
                </Button>
                <Button type="submit" size="sm" loading={saving}>
                  목표 저장
                </Button>
              </div>
            </form>
          </PopoverContent>
        </Popover>
      </header>
      <GoalProgress
        current={current}
        goal={Number(draft) > 0 ? Number(draft) : goal}
      />
      <div className="mt-5 grid gap-2">
        <span className="text-sm font-medium">월간 목표 조절</span>
        <Slider
          min={1}
          max={Math.max(2000, goal, current * 2)}
          value={[Number(draft) || goal]}
          disabled={saving}
          labels={["월간 목표 조절"]}
          onValueChange={([value]) => edit(String(value))}
          formatValueText={(value) => format.format(value) + "명"}
        />
        {Number(draft) !== goal && (
          <form onSubmit={save} className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={() => edit(String(goal))}
            >
              취소
            </Button>
            <Button type="submit" loading={saving}>
              목표 저장
            </Button>
          </form>
        )}
      </div>
      <div className="mt-5 border-t border-border pt-4">
        <p className="mb-3 text-[13px] font-semibold">주별 가입자</p>
        {weeks.length ? (
          <ol className="grid gap-2.5">
            {weeks.map((value, index) => (
              <li
                key={index}
                className="flex items-center gap-3 text-xs tabular-nums"
              >
                <span className="text-muted-foreground">{index + 1}주차</span>
                <div
                  aria-hidden
                  className="h-1.5 flex-1 rounded-full bg-foreground/5"
                >
                  <div
                    className="h-full rounded-full bg-(--ui-action,var(--primary))"
                    style={{
                      width: (value / peak) * 100 + "%",
                      opacity: value === peak ? 1 : 0.42,
                    }}
                  />
                </div>
                <span className="min-w-10 text-end font-medium">
                  {format.format(value)}명
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-xs text-muted-foreground">
            아직 집계된 주가 없어요.
          </p>
        )}
      </div>
    </section>
  )
}

export function GoalProgress({
  current,
  goal,
}: {
  current: number
  goal: number
}) {
  const remaining = goal - current
  if (!(goal > 0) || !Number.isFinite(goal) || !Number.isFinite(current))
    return (
      <p className="text-sm text-muted-foreground">비교할 목표가 없어요.</p>
    )
  return (
    <>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-1.5">
          <NumberValue
            value={current}
            className="text-[42px] font-semibold tracking-[-.05em]"
          />
          <span className="text-[13px] text-muted-foreground">
            / {format.format(goal)}명
          </span>
        </div>
        <NumberValue
          className="text-base font-semibold text-(--ui-secondary-fg,var(--foreground))"
          value={current / goal}
          options={{ style: "percent", maximumFractionDigits: 1 }}
        />
      </div>
      <Meter
        aria-label="가입 목표 달성률"
        aria-valuetext={
          format.format(goal) + "명 중 " + format.format(current) + "명"
        }
        min={0}
        max={goal}
        value={Math.max(0, Math.min(current, goal))}
        className="mt-3 h-2 w-full"
      />
      <p
        role="status"
        className="mt-3 flex items-center gap-1.5 text-[15px] font-medium break-keep"
      >
        {remaining > 0 ? (
          <Flag
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground"
          />
        ) : (
          <Check aria-hidden className="size-4 shrink-0 text-emerald-600" />
        )}
        {remaining > 0
          ? "목표까지 " + format.format(remaining) + "명 남았어요."
          : remaining === 0
            ? "목표를 달성했어요."
            : "목표보다 " + format.format(-remaining) + "명 더 가입했어요."}
      </p>
    </>
  )
}
