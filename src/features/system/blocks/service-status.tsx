"use client"

import { useId, useState } from "react"
import { Activity, ChevronDown, RefreshCw } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Timeline } from "@/components/ui/display"

const incident = [
  {
    id: "delay",
    time: "14:05",
    label: "파일 동기화 지연 확인",
    detail: "큰 파일의 업로드가 늦어지고 있어요.",
  },
  {
    id: "fix",
    time: "14:12",
    label: "처리 용량 확대",
    detail: "대기 중인 파일을 순서대로 처리하고 있어요.",
  },
  {
    id: "restored",
    time: "14:20",
    label: "동기화 정상화",
    detail: "대기 중이던 파일을 모두 저장했어요.",
  },
]
const active = {
  time: "14:12",
  title: "파일 동기화가 늦어지고 있어요",
  detail:
    "처리 용량을 늘려 순서대로 저장하고 있어요. 파일은 다시 올리지 않아도 돼요.",
  services: [
    { name: "로그인", delayed: false },
    { name: "문서 편집", delayed: false },
    { name: "파일 동기화", delayed: true },
  ],
  events: incident.slice(0, 2),
}
type Snapshot = typeof active

async function demoRefresh(): Promise<Snapshot> {
  await new Promise((resolve) => window.setTimeout(resolve, 450))
  return {
    time: "14:20",
    title: "모든 서비스가 정상이에요",
    detail: "기다리던 파일도 모두 저장됐어요.",
    services: active.services.map((service) => ({
      ...service,
      delayed: false,
    })),
    events: incident,
  }
}

export default function Example({
  initial = active,
  onRefresh = demoRefresh,
}: {
  initial?: Snapshot
  onRefresh?: () => Promise<Snapshot>
} = {}) {
  const id = useId()
  const [selection, select] = useState(
    initial.services.find((s) => s.delayed)?.name ?? ""
  )
  const [snapshot, setSnapshot] = useState(initial)
  const [state, setState] = useState<"idle" | "current" | "error">("idle")
  const { pending: checking, run } = useSingleRequest()
  async function refresh() {
    setState("idle")
    const result = await run(onRefresh)
    if (!result) return
    if (!result.ok) {
      setState("error")
      return
    }
    setSnapshot(result.value)
    setState("current")
  }

  return (
    <section
      data-block-preview="service-status"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[32rem] min-w-0 py-4 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <Activity size={17} aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground">
            Studio · {onRefresh === demoRefresh ? "예시" : "모니터링"}
          </p>
          <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
            서비스 상태
          </h3>
        </div>
        <Button
          type="button"
          size="icon-sm"
          variant="tertiary"
          aria-label="상태 새로고침"
          title="상태 새로고침"
          aria-disabled={checking}
          onClick={refresh}
        >
          <RefreshCw
            aria-hidden
            className={checking ? "motion-safe:animate-spin" : undefined}
          />
        </Button>
      </header>
      <div role="status" aria-atomic="true" className="mt-5 break-keep">
        <p className="text-xs text-muted-foreground tabular-nums">
          {checking
            ? "확인 중…"
            : snapshot.time +
              " 기준" +
              (state === "current" ? " · 최신 상태예요" : "")}
        </p>
        <h4 className="mt-1 text-lg/6 font-semibold tracking-tight">
          {snapshot.title}
        </h4>
        <p className="mt-1.5 text-[13px]/5 text-muted-foreground">
          {snapshot.detail}
        </p>
      </div>
      {state === "error" && (
        <p role="alert" className="mt-2 text-xs text-red-700 dark:text-red-300">
          새 상태를 불러오지 못했어요. 잠시 후 다시 확인해 주세요.
        </p>
      )}
      <ul className="my-4 grid gap-1 border-y border-border py-3">
        {snapshot.services.map(({ name, delayed }) => {
          return (
            <li key={name} className="grid text-[15px]">
              <button
                className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 ring-ring focus-visible:ring-2 aria-pressed:bg-muted"
                aria-pressed={selection === name}
                onClick={() => select(name)}
              >
                {name}
                <Badge
                  variant="secondary"
                  className={
                    delayed
                      ? "bg-amber-500/12 text-amber-800 dark:text-amber-300"
                      : "bg-transparent text-emerald-800 dark:text-emerald-300"
                  }
                >
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full bg-current"
                  />
                  {delayed ? "지연" : "정상"}
                </Badge>
              </button>
            </li>
          )
        })}
      </ul>
      {selection && (
        <p className="text-sm font-medium">
          {selection} ·{" "}
          {selection === "파일 동기화"
            ? snapshot.events.map((event) => event.time).join(" → ")
            : "최근 장애 기록이 없어요."}
        </p>
      )}
      {selection === "파일 동기화" && snapshot.events.length > 0 && (
        <Collapsible
          defaultOpen
          className="group border-t border-border/60 pt-2"
        >
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-between px-1"
            >
              복구 이력
              <ChevronDown
                className="transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                aria-hidden
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="px-2 pt-2 pb-1 break-keep">
            <Timeline
              events={snapshot.events.slice().reverse()}
              collapsibleDetails
            />
          </CollapsibleContent>
        </Collapsible>
      )}
    </section>
  )
}
