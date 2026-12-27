"use client"

import { useId, useRef, useState, type ReactNode } from "react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CheckResult,
  CountUp,
  LoadingDots,
  NumberSlot,
  OrbitLoader,
  ReactionMark,
  SearchLoader,
  useAnimatedValue,
} from "@/components/ui/lab-feedback"
import { NumberValue } from "@/components/ui/number-value"
import { Progress, ProgressCircle } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"

function LabCard({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section
      data-lab={name}
      aria-label={name}
      className="grid min-h-48 place-items-center content-between gap-4 rounded-2xl border bg-card p-4"
    >
      <h4 className="justify-self-start text-sm font-medium">
        {name.replace(/([a-z])([A-Z])/g, "$1 $2")}
      </h4>
      <div className="grid w-full min-w-0 place-items-center gap-4">
        {children}
      </div>
    </section>
  )
}

function Loader({ name, children }: { name: string; children: ReactNode }) {
  const [active, setActive] = useState(true)
  return (
    <LabCard name={name}>
      <div className="grid h-20 place-items-center text-[color:var(--ui-action,var(--primary))]">
        {active ? (
          children
        ) : (
          <span className="text-xs text-muted-foreground">대기 종료</span>
        )}
      </div>
      <Button size="sm" variant="ghost" onClick={() => setActive(!active)}>
        {active ? "중지" : "다시 시작"}
      </Button>
    </LabCard>
  )
}

function SkeletonCard() {
  const mask = useId()
  return (
    <Loader name="Skeleton">
      <svg
        role="status"
        aria-label="내용 불러오는 중"
        viewBox="0 0 194 138"
        className="w-full max-w-40 overflow-hidden text-foreground/10"
      >
        <defs>
          <clipPath id={mask}>
            <rect width="194" height="100" rx="14" />
            <rect y="107" width="194" height="12" rx="6" />
            <rect y="126" width="146" height="12" rx="6" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${mask})`}>
          <rect width="194" height="138" fill="currentColor" />
          <foreignObject width="194" height="138">
            <div className="relative h-full" data-slot="lab-skeleton-group">
              <span data-slot="lab-shine" />
            </div>
          </foreignObject>
        </g>
      </svg>
    </Loader>
  )
}

function ButtonLoader() {
  const [busy, setBusy] = useState(false)
  return (
    <LabCard name="ButtonLoader">
      <Button
        loading={busy}
        size="lg"
        className="h-14 w-full max-w-64 rounded-[14px] text-base font-semibold"
        onClick={() => setBusy(true)}
      >
        변경 사항 저장
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={!busy}
        onClick={() => setBusy(false)}
      >
        저장 끝내기
      </Button>
    </LabCard>
  )
}

function ProgressDemo({ circle = false }: { circle?: boolean }) {
  const [value, setValue] = useState(0)
  const node = useRef<HTMLButtonElement>(null)
  const pct = useAnimatedValue(value, 900, undefined, node)
  return (
    <LabCard name={circle ? "ProgressOval" : "ProgressBar"}>
      {circle ? (
        <ProgressCircle
          indicatorClassName="motion-safe:transition-none!"
          value={pct}
          size={80}
          strokeWidth={10}
          aria-label="진행률"
          className="text-sm font-semibold"
        >
          {Math.round(pct)}%
        </ProgressCircle>
      ) : (
        <div className="flex w-full max-w-64 items-center gap-2">
          <Progress
            indicatorClassName="motion-safe:transition-none!"
            value={pct}
            aria-label="진행률"
          />
          <span className="w-9 shrink-0 text-right text-[13px] font-medium tabular-nums">
            {Math.round(pct)}%
          </span>
        </div>
      )}
      <Button
        size="sm"
        variant="ghost"
        ref={node}
        onClick={() => setValue(value === 100 ? 0 : value + 50)}
      >
        {value === 100 ? "처음부터" : "50% 진행"}
      </Button>
    </LabCard>
  )
}

function ReactionDemo({
  name,
  kind,
  count = false,
}: {
  name: string
  kind: "bookmark" | "like" | "good"
  count?: boolean
}) {
  const [active, setActive] = useState(false)
  return (
    <LabCard name={name}>
      <ReactionMark
        kind={kind}
        pressed={active}
        onPressedChange={setActive}
        count={count ? <NumberValue value={active ? 13 : 12} /> : null}
      />
    </LabCard>
  )
}

function CheckDemo({ ring = false }: { ring?: boolean }) {
  const [key, replay] = useState(0)
  return (
    <LabCard name={ring ? "CheckRing" : "CheckPop"}>
      <CheckResult key={key} variant={ring ? "ring" : "pop"} />
      <Button size="sm" variant="ghost" onClick={() => replay(key + 1)}>
        다시 보기
      </Button>
    </LabCard>
  )
}

function Numbers({
  mode,
}: {
  mode: "NumberCountUp" | "NumberRoll" | "NumberSlot"
}) {
  const manual = mode === "NumberRoll"
  const [n, setN] = useState(manual ? 20 : 1000)
  return (
    <LabCard name={mode}>
      <div className="flex min-w-0 items-center justify-center gap-2 text-[22px]/[30px] font-extrabold tracking-[-.4px]">
        {manual && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="size-7 rounded-md"
            aria-label="수량 낮추기"
            onClick={() => setN((i) => i - 1)}
          >
            <Minus />
          </Button>
        )}
        {mode === "NumberSlot" ? (
          <NumberSlot value={n} />
        ) : manual ? (
          <NumberValue value={n} className="min-w-12 text-center" />
        ) : (
          <CountUp value={n} />
        )}
        {manual && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="size-7 rounded-md"
            aria-label="수량 높이기"
            onClick={() => setN((i) => i + 1)}
          >
            <Plus />
          </Button>
        )}
      </div>
      {!manual && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setN(n === 1000 ? 9999 : 1000)}
        >
          {n === 1000 ? "값 바꾸기" : "다시 시작"}
        </Button>
      )}
    </LabCard>
  )
}

export default function Example({
  sample,
  renderLink,
}: { sample?: string; renderLink?: (id: string) => ReactNode } = {}) {
  const cards: Record<string, ReactNode> = {
    DotLoader: (
      <Loader name="DotLoader">
        <LoadingDots size="display" />
      </Loader>
    ),
    ButtonLoader: <ButtonLoader />,
    RadialDotLoader: (
      <Loader name="RadialDotLoader">
        <OrbitLoader />
      </Loader>
    ),
    SpinnerLoader: (
      <Loader name="SpinnerLoader">
        <Spinner className="size-[50px]" strokeWidth={3.8} />
      </Loader>
    ),
    Skeleton: <SkeletonCard />,
    SearchLoader: (
      <Loader name="SearchLoader">
        <SearchLoader />
      </Loader>
    ),
    ThinkingIndicator: (
      <Loader name="ThinkingIndicator">
        <span className="flex items-center gap-1.5 text-sm">
          <OrbitLoader variant="thinking" className="size-6" />
          <span className="text-muted-foreground">AI가 생각 중</span>
        </span>
      </Loader>
    ),
    ProgressBar: <ProgressDemo />,
    ProgressOval: <ProgressDemo circle />,
    BookmarkClick: <ReactionDemo name="BookmarkClick" kind="bookmark" />,
    LikeClick: <ReactionDemo name="LikeClick" kind="like" />,
    GoodClick: <ReactionDemo name="GoodClick" kind="good" />,
    ClickCountUp: <ReactionDemo name="ClickCountUp" kind="like" count />,
    CheckRing: <CheckDemo ring />,
    CheckPop: <CheckDemo />,
    NumberCountUp: <Numbers mode="NumberCountUp" />,
    NumberRoll: <Numbers mode="NumberRoll" />,
    NumberSlot: <Numbers mode="NumberSlot" />,
  }
  if (sample) return cards[sample] ?? null
  return (
    <div className="grid w-full max-w-4xl min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Object.entries(cards).map(([id, card]) => (
        <div key={id} className="grid min-w-0 grid-rows-[1fr_auto] gap-1">
          {card}
          {renderLink?.(id)}
        </div>
      ))}
    </div>
  )
}
