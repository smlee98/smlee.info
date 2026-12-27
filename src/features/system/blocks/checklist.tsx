"use client"

import { useId, useState } from "react"
import { ChevronDown, CircleCheck, ListChecks, RotateCcw } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Progress } from "@/components/ui/progress"

const steps = [
  {
    id: "workspace",
    label: "작업실 만들기",
    description: "함께 쓸 공간의 이름을 정해요.",
  },
  {
    id: "profile",
    label: "프로필 꾸미기",
    description: "팀이 나를 알아볼 수 있게 소개해요.",
  },
  {
    id: "invite",
    label: "팀원 초대하기",
    description: "같이 작업할 사람을 초대해요.",
  },
  {
    id: "document",
    label: "첫 문서 만들기",
    description: "공유하고 싶은 내용을 적어 보세요.",
  },
] as const
type Step = (typeof steps)[number]["id"]

export default function Example({
  initialCompleted = ["workspace"],
  onChange,
}: {
  initialCompleted?: readonly Step[]
  onChange?: (completed: readonly Step[]) => void | Promise<void>
} = {}) {
  const id = useId()
  const [open, setOpen] = useState(true)
  const [completed, setCompleted] = useState<readonly Step[]>(() => {
    const defaults = new Set(initialCompleted)
    return steps.map((step) => step.id).filter((key) => defaults.has(key))
  })
  const [previous, setPrevious] = useState<readonly Step[] | null>(null)
  const { run, pending } = useSingleRequest()
  const [error, setError] = useState("")
  const nextStep = steps.find((step) => !completed.includes(step.id))?.id
  const remaining = steps.length - completed.length
  const checked = completed.length === steps.length

  async function commit(next: readonly Step[], undo = false) {
    if (pending) return
    setError("")
    const result = await run(() => onChange?.(next))
    if (!result) return
    if (!result.ok) {
      setError("변경을 반영하지 못했어요. 다시 시도해 주세요.")
      return
    }
    setPrevious(undo ? null : completed)
    setCompleted(next)
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="checklist"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="studio-block-icon grid">
          {checked ? (
            <CircleCheck aria-hidden className="size-5" />
          ) : (
            <ListChecks aria-hidden className="size-5" />
          )}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            Studio · 시작하기
          </p>
          <h2
            id={id + "-title"}
            className="text-base/6 font-semibold tracking-tight"
          >
            시작 체크리스트
          </h2>
        </div>
      </div>
      <Collapsible open={open} onOpenChange={setOpen} className="mt-4">
        <div className="rounded-2xl bg-muted/55 px-3 pb-3">
          <CollapsibleTrigger className="group flex min-h-10 w-full flex-wrap items-center justify-between gap-1 rounded-lg text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="tabular-nums">
              {steps.length}개 중 {completed.length}개 완료
            </span>
            <span className="ms-auto flex items-center gap-1 text-xs text-muted-foreground">
              {open ? "접기" : "펼치기"}
              <ChevronDown
                aria-hidden
                className="size-3.5 group-data-[state=open]:rotate-180 motion-safe:transition-transform"
              />
            </span>
          </CollapsibleTrigger>
          <Progress
            className="h-1.5"
            value={completed.length}
            max={steps.length}
            aria-label="체크리스트 진행률"
            aria-valuetext={
              completed.length + "개 완료, 전체 " + steps.length + "개"
            }
          />
        </div>
        <CollapsibleContent>
          <ul className="mt-2 divide-y divide-border/70">
            {steps.map(({ id: key, label, description }) => {
              const done = completed.includes(key)
              const active = key === nextStep
              return (
                <li key={key}>
                  <label
                    className="my-0.5 flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-muted/35 data-[next=true]:bg-(--ui-action,var(--primary))/7 motion-safe:transition-colors"
                    data-next={active}
                  >
                    <Checkbox
                      checked={done}
                      aria-label={label}
                      aria-disabled={pending}
                      aria-describedby={active ? id + key : undefined}
                      onCheckedChange={(next) =>
                        commit(
                          next === true
                            ? [...completed, key]
                            : completed.filter((step) => step !== key)
                        )
                      }
                    />
                    <span className="min-w-0 grow">
                      <span
                        className={
                          done
                            ? "block text-sm text-muted-foreground"
                            : "block text-sm font-medium"
                        }
                      >
                        {label}
                      </span>
                      {active && (
                        <span
                          id={id + key}
                          className="block text-xs/4 text-muted-foreground"
                        >
                          {description}
                        </span>
                      )}
                    </span>
                    {(done || active) && (
                      <Badge
                        variant="secondary"
                        className="shrink-0 @max-[15rem]:hidden"
                        aria-hidden
                      >
                        {done ? "완료" : "다음"}
                      </Badge>
                    )}
                  </label>
                </li>
              )
            })}
          </ul>
        </CollapsibleContent>
      </Collapsible>

      {error && (
        <p role="alert" className="mt-2 text-xs/5 text-destructive">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-xs font-medium text-muted-foreground">
          {checked ? "모든 항목을 완료했어요." : remaining + "개 남았어요."}
        </p>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-disabled={!previous || pending}
          onClick={() => {
            if (previous) void commit(previous, true)
          }}
        >
          <RotateCcw aria-hidden /> 되돌리기
        </Button>
      </div>
    </section>
  )
}
