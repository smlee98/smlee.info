"use client"

import { useId, useRef, useState } from "react"
import { ArrowRight, Layers3 } from "lucide-react"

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
  const [status, setStatus] = useState("")
  const confirmed = useRef(false)
  const selectedRadio = useRef<HTMLButtonElement>(null)
  const picked = plans.find((plan) => plan.id === draft.plan) ?? plans[0]
  const changed = current.plan !== draft.plan || current.cycle !== draft.cycle

  function update(selection: Selection) {
    setDraft(selection)
    setStatus("")
  }

  return (
    <section
      data-block-preview="plans"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[26rem] text-sm"
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <Layers3 className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Studio · 구독</p>
          <h3 id={id} className="text-base/5 font-semibold tracking-tight">
            요금제 변경
          </h3>
        </div>
      </header>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold">결제 주기</h4>
        <ToggleGroup
          type="single"
          aria-label="결제 주기"
          value={draft.cycle}
          onValueChange={(cycle) => {
            if (cycle === "month" || cycle === "year")
              update({ ...draft, cycle })
          }}
          size="sm"
          spacing={0}
          className="w-fit shrink-0 rounded-full bg-muted"
        >
          <ToggleGroupItem value="month">월간</ToggleGroupItem>
          <ToggleGroupItem value="year">연간</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <RadioGroup
        value={draft.plan}
        aria-label="요금제 선택"
        onValueChange={(plan) => {
          if (plan === "basic" || plan === "team") update({ ...draft, plan })
        }}
        className="mt-3 gap-2"
      >
        {plans.map((plan) => (
          <label
            key={plan.id}
            data-picked={draft.plan === plan.id}
            className="flex cursor-pointer flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border border-border/70 px-3 py-2.5 transition-colors data-[picked=true]:border-[var(--ui-action,var(--primary))]/45 data-[picked=true]:bg-[color-mix(in_oklab,var(--ui-action,var(--primary))_5%,var(--card))] motion-reduce:transition-none"
          >
            <RadioGroupItem
              ref={plan.id === draft.plan ? selectedRadio : undefined}
              value={plan.id}
              aria-label={plan.name}
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-1.5 font-medium">
                {plan.name}
                {plan.id === current.plan && (
                  <Badge variant="secondary" className="text-[10px]">
                    이용 중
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
      <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-border/65 pt-3">
        <div className="min-w-0" aria-live="polite">
          <p className="text-xs text-muted-foreground">
            {cycleLabel[draft.cycle]} 결제할 금액
          </p>
          <p className="mt-0.5 text-lg font-semibold tracking-tight tabular-nums">
            {won(picked[draft.cycle])}
          </p>
        </div>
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
                {cycleLabel[draft.cycle]} {won(picked[draft.cycle])}이에요.
                예시라 실제로 결제하지 않아요.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="grid grid-cols-2 gap-2">
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  confirmed.current = true
                  setCurrent(draft)
                  setStatus(
                    picked.name +
                      " " +
                      cycleLabel[draft.cycle] +
                      " 결제로 바꿨어요."
                  )
                }}
              >
                변경하기
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <p role="status" className="mt-2 text-xs/5 text-muted-foreground">
        {status || "예시 요금제예요. 실제로 결제하지 않아요."}
      </p>
    </section>
  )
}
