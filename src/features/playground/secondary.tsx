"use client"

import { useRef, useState } from "react"
import { FileTextIcon, SmartphoneIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { haptic } from "@/registry/lib/haptic"
import {
  ChevronsUpDownIcon,
  type ChevronsUpDownIconHandle,
} from "@/registry/transformed/components/chevrons-up-down-icon"
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
} from "@/registry/transformed/components/contribution-graph"
import { CopyButton } from "@/registry/transformed/components/copy-button"
import { MiddleTruncation } from "@/registry/transformed/components/middle-truncation"

import type { Values } from "./catalog"
import { activities, filename, options } from "./secondary-code"

function CopyDemo({
  text,
  onSuccess,
}: {
  text: string
  onSuccess: () => void
}) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative flex w-full max-w-60 min-w-0 flex-col items-center">
      <div className="flex w-full items-center gap-2 rounded-xl border bg-background py-1.5 pr-1.5 pl-3">
        <span className="min-w-0 flex-1 truncate text-sm" title={text}>
          {text || "빈 문자열"}
        </span>
        <CopyButton
          aria-label="샘플 문구 복사"
          className="shrink-0"
          size="icon-sm"
          variant="secondary"
          text={text}
          onClick={() => setFailed(false)}
          onCopySuccess={onSuccess}
          onCopyError={() => setFailed(true)}
        />
      </div>
      {failed && (
        <p
          className="absolute top-full mt-2 text-xs text-destructive"
          role="status"
        >
          복사하지 못했어요. 다시 시도해 주세요.
        </p>
      )}
    </div>
  )
}

function ChevronDemo({ duration }: { duration: number }) {
  const [flipped, setFlipped] = useState(false)
  const icon = useRef<ChevronsUpDownIconHandle>(null)
  const reduce = useReducedMotion()

  return (
    <Button
      className="size-14 rounded-2xl border bg-background text-foreground shadow-xs [&_svg]:size-6"
      aria-label="화살표 방향 바꾸기"
      aria-pressed={flipped}
      size="icon"
      variant="outline"
      onClick={() => {
        if (flipped) icon.current?.stopAnimation()
        else icon.current?.startAnimation()
        setFlipped(!flipped)
      }}
    >
      <ChevronsUpDownIcon ref={icon} duration={reduce ? 0 : duration} />
    </Button>
  )
}

function HapticDemo({ pattern }: { pattern: number | number[] }) {
  const [status, setStatus] = useState(
    "지원되는 모바일 기기에서 느낄 수 있어요"
  )

  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="outline"
        className="gap-2 rounded-xl bg-background"
        onClick={() => {
          if (!window.matchMedia("(pointer: coarse)").matches) {
            setStatus("이 기기에서는 진동을 지원하지 않아요")
            return
          }
          haptic(pattern)
          setStatus(
            "vibrate" in navigator
              ? "기기 설정에 따라 진동이 느껴지지 않을 수 있어요"
              : "기기에 따라 기본 진동만 느낄 수 있어요"
          )
        }}
      >
        <SmartphoneIcon aria-hidden />
        진동 체험하기
      </Button>
      <p role="status" className="text-center text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  )
}

export function SecondaryDemo({
  slug,
  values,
}: {
  slug: string
  values: Values
}) {
  const toastOptions = useToastOptions()
  const { text, duration, pattern, width, ellipsis, palette } = options(values)

  switch (slug) {
    case "copy-button":
      return (
        <CopyDemo
          key={text}
          onSuccess={() => toast.success("문구를 복사했어요.", toastOptions())}
          text={text}
        />
      )
    case "chevrons-up-down-icon":
      return <ChevronDemo duration={duration} />
    case "haptic":
      return <HapticDemo key={String(pattern)} pattern={pattern} />
    case "middle-truncation":
      return (
        <div className="flex w-full max-w-80 justify-center">
          <div
            className="flex min-w-0 items-center gap-2 overflow-hidden rounded-xl border bg-background px-2.5 py-2.5"
            style={{ width }}
            title={filename}
          >
            <FileTextIcon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            <MiddleTruncation className="text-xs" ellipsis={ellipsis}>
              {filename}
            </MiddleTruncation>
          </div>
        </div>
      )
    case "github-contributions":
      return (
        <figure className="flex flex-col items-center">
          <ContributionGraph
            data={activities}
            blockSize={10}
            blockMargin={3}
            fontSize={10}
          >
            <ContributionGraphCalendar
              hideMonthLabels
              title="12주간의 예시 기여 그래프"
            >
              {({ activity, dayIndex, weekIndex }) => (
                <ContributionGraphBlock
                  activity={activity}
                  dayIndex={dayIndex}
                  weekIndex={weekIndex}
                  style={
                    palette ? { fill: palette[activity.level] } : undefined
                  }
                >
                  <title>{`${activity.date}: ${activity.count}회`}</title>
                </ContributionGraphBlock>
              )}
            </ContributionGraphCalendar>
          </ContributionGraph>
          <figcaption className="mt-2 text-xs text-muted-foreground">
            예시 데이터 · 12주
          </figcaption>
        </figure>
      )
    default:
      return null
  }
}
