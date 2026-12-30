"use client"

import { useId, useRef, useState } from "react"
import { ArrowRight, Layers3 } from "lucide-react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const plans = [
  {
    id: "basic",
    name: "베이직",
    detail: "작업실 1개 · 팀원 3명",
    month: 9000,
    year: 90000,
  },
  {
    id: "team",
    name: "팀",
    detail: "작업실 5개 · 팀원 15명",
    month: 18000,
    year: 180000,
  },
] as const
type Cycle = "month" | "year"
type Selection = { plan: (typeof plans)[number]["id"]; cycle: Cycle }
const cycleLabel = { month: "매월", year: "매년" }
const won = (amount: number) => amount.toLocaleString("ko-KR") + "원"

export default function Example() {
  const id = useId()
  const [current, setCurrent] = useState<Selection>({
    plan: "basic",
    cycle: "month",
  })
  const [draft, setDraft] = useState(current)
  const confirmed = useRef(false)
  const selectedRadio = useRef<HTMLButtonElement>(null)
  const picked = plans.find((plan) => plan.id === draft.plan) ?? plans[0]
  const changed = current.plan !== draft.plan || current.cycle !== draft.cycle

  const active = plans.find((plan) => plan.id === current.plan) ?? plans[0]
  const annual = current.cycle === "year" || draft.cycle === "year"
  const comparable = (selection: Selection, price: number) =>
    annual && selection.cycle === "month" ? price * 12 : price
  const before = comparable(current, active[current.cycle])
  const after = comparable(draft, picked[draft.cycle])
  const difference = after - before
  const comparison =
    difference === 0
      ? "같은 금액"
      : won(Math.abs(difference)) + (difference > 0 ? " 증가" : " 절약")

  const period = (plan: string, cycle: Cycle) =>
    plan + (cycle === "year" ? " 연간" : annual ? " 월간 × 12" : " 월간")
  const breakdown = (
    <dl className="grid gap-1.5 rounded-xl bg-muted/55 p-3 text-[13px]/5 tabular-nums">
      {[
        ["현재 · " + period(active.name, current.cycle), won(before)],
        ["변경 · " + period(picked.name, draft.cycle), won(after)],
        [(annual ? "1년" : "한 달") + " 차액", comparison],
      ].map(([label, value]) => (
        <div
          key={label}
          className="flex flex-wrap justify-between gap-x-2 last:mt-0.5 last:border-t last:pt-1.5 last:font-semibold @max-[18rem]:grid @max-[18rem]:justify-items-start"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="ms-auto @max-[18rem]:ms-0">{value}</dd>
        </div>
      ))}
    </dl>
  )
  return (
    <section
      data-block-preview="plans"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[32rem] min-w-0 py-4 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <Layers3 className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Studio · 구독</p>
          <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
            요금제 변경
          </h3>
        </div>
      </header>
      <div
        className="mt-4 min-w-0 border-b border-border pb-4"
        aria-live="polite"
      >
        <p className="text-xs text-muted-foreground">
          {cycleLabel[draft.cycle]} 결제할 금액
        </p>
        <p className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-[32px]/10 font-semibold tracking-tight tabular-nums">
          <span className="text-[15px] font-medium">2027년 1월 12일</span>
          {won(picked[draft.cycle])}
        </p>
        {draft.cycle === "year" && (
          <p className="mt-1 text-end text-sm text-muted-foreground">
            한 번에 결제 · 월 {won(picked.year / 12)}씩
          </p>
        )}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        현재 계약 · {active.name}{" "}
        <span className="font-medium text-foreground tabular-nums">
          {cycleLabel[current.cycle]} {won(active[current.cycle])}
        </span>
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-semibold">결제 주기</h4>
        <ToggleGroup
          type="single"
          aria-label="결제 주기"
          value={draft.cycle}
          onValueChange={(cycle) => {
            if (cycle === "month" || cycle === "year")
              setDraft({ ...draft, cycle })
          }}
          size="sm"
          spacing={0}
          className="w-fit shrink-0 rounded-xl bg-muted"
        >
          <ToggleGroupItem value="month">월간</ToggleGroupItem>
          <ToggleGroupItem value="year">연간</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <RadioGroup
        value={draft.plan}
        aria-label="요금제 선택"
        onValueChange={(plan) => {
          if (plan === "basic" || plan === "team") setDraft({ ...draft, plan })
        }}
        className="mt-5 gap-2"
      >
        {plans.map((plan) => (
          <label
            key={plan.id}
            data-picked={draft.plan === plan.id}
            className="flex cursor-pointer flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-border/70 px-3 py-4 transition-colors data-[picked=true]:border-[var(--ui-action,var(--primary))]/45 data-[picked=true]:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_5%,var(--card))] motion-reduce:transition-none"
          >
            <RadioGroupItem
              className="size-5 shrink-0"
              ref={plan.id === draft.plan ? selectedRadio : undefined}
              value={plan.id}
              aria-label={plan.name}
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-1.5 font-medium">
                {plan.name}
                {plan.id === current.plan && (
                  <Badge variant="secondary" className="text-[10px]">
                    {current.cycle === draft.cycle
                      ? "이용 중"
                      : current.cycle === "month"
                        ? "월간 이용 중"
                        : "연간 이용 중"}
                  </Badge>
                )}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {plan.detail}
              </span>
            </span>
            <span className="w-full ps-[26px] text-[13px] font-medium tabular-nums @min-[17rem]:w-auto @min-[17rem]:ps-0">
              {won(plan[draft.cycle])}
            </span>
          </label>
        ))}
      </RadioGroup>
      {changed && (
        <div className="mt-3" role="status">
          {breakdown}
        </div>
      )}
      <div className="mt-4 grid gap-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" size="sm" disabled={!changed}>
              변경 확인
              <ArrowRight aria-hidden />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent
            onCloseAutoFocus={(event) => {
              if (!confirmed.current) return
              event.preventDefault()
              confirmed.current = false
              selectedRadio.current?.focus({ preventScroll: true })
            }}
          >
            <AlertDialogHeader className="gap-2">
              <AlertDialogTitle>
                {draft.plan === current.plan
                  ? "결제 주기를 바꿀까요?"
                  : picked.name + " 요금제로 바꿀까요?"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                다음 결제일부터 {cycleLabel[draft.cycle]}{" "}
                {won(picked[draft.cycle])}이에요. 실제로 결제하지 않아요.
              </AlertDialogDescription>
            </AlertDialogHeader>
            {breakdown}
            <AlertDialogFooter className="grid grid-cols-2 gap-2">
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  confirmed.current = true
                  setCurrent(draft)
                  toast.success("예시 요금제를 변경했어요.")
                }}
              >
                변경하기
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <p className="mt-2 text-xs/5 text-muted-foreground">
        다음 결제일부터 적용하는 예시예요. 실제로 결제하지 않아요.
      </p>
    </section>
  )
}
