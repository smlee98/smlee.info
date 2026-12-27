"use client"

import { useId, useRef, useState } from "react"
import {
  CheckIcon,
  ChevronLeft,
  ChevronRight,
  FileTextIcon,
  SmartphoneIcon,
} from "lucide-react"
import { useReducedMotion } from "motion/react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  ChevronsUpDownIcon,
  type ChevronsUpDownIconHandle,
} from "@/registry/components/chevrons-up-down-icon"
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
} from "@/registry/components/contribution-graph"
import { MiddleTruncation } from "@/registry/components/middle-truncation"
import { haptic } from "@/registry/lib/haptic"
import { CopyButton } from "@/registry/transformed/components/copy-button"

import type { Values } from "./catalog"
import {
  activities,
  calendarLabels,
  filenames,
  options,
} from "./secondary-code"

function CopyDemo({
  text,
  onSuccess,
}: {
  text: string
  onSuccess: () => void
}) {
  const [failed, setFailed] = useState(false)
  const errorId = useId()

  return (
    <div className="relative flex w-full max-w-60 min-w-0 flex-col items-center">
      <div className="flex w-full items-center gap-2 rounded-xl border bg-background py-1.5 pr-1.5 pl-3">
        <span className="min-w-0 flex-1 truncate text-sm" title={text}>
          {text || "빈 문자열"}
        </span>
        <CopyButton
          aria-label="샘플 문구 복사"
          aria-describedby={failed ? errorId : undefined}
          className="shrink-0 pointer-coarse:size-11"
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
          id={errorId}
          className="absolute bottom-full mb-2 text-center text-xs break-keep text-destructive"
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
    <Popover
      open={flipped}
      onOpenChange={(next) => {
        setFlipped(next)
        if (next) icon.current?.startAnimation()
        else icon.current?.stopAnimation()
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="min-w-36 justify-between gap-6"
        >
          파일 정보
          <ChevronsUpDownIcon
            ref={icon}
            duration={reduce ? 0 : duration}
            className="size-5 text-muted-foreground"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="파일 정보" className="w-48 gap-1 p-3">
        <p className="text-sm font-medium">프로젝트 안내서</p>
        <p className="text-xs text-muted-foreground">PDF · 1.2MB</p>
      </PopoverContent>
    </Popover>
  )
}

function HapticDemo({ pattern }: { pattern: number | number[] }) {
  const [supported, setSupported] = useState<boolean>()

  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="outline"
        className="gap-2 rounded-xl bg-background"
        onClick={() => setSupported(haptic(pattern))}
      >
        {supported === undefined ? (
          <SmartphoneIcon aria-hidden />
        ) : (
          <CheckIcon aria-hidden />
        )}
        진동 체험하기
      </Button>
      <p role="status" className="text-center text-xs text-muted-foreground">
        {supported === undefined
          ? "지원되는 모바일 기기에서 느낄 수 있어요"
          : supported
            ? "기기 설정에 따라 진동이 다를 수 있어요"
            : "이 기기에서는 진동을 지원하지 않아요"}
      </p>
    </div>
  )
}

function ContributionDemo({
  palette,
}: {
  palette: ReturnType<typeof options>["palette"]
}) {
  const [index, select] = useState(() =>
    activities.findIndex((day) => day.date === "2026-12-31")
  )
  const [reading, setReading] = useState(false)
  const activity = activities[index]
  const caption =
    activity.date.replaceAll("-", ". ") + " · " + activity.count + "회"
  const move = (n: number) =>
    select(Math.max(0, Math.min(activities.length - 1, n)))
  return (
    <figure className="flex max-w-full flex-col items-center gap-2">
      <ContributionGraph
        data={activities}
        blockSize={12}
        blockMargin={4}
        fontSize={11}
        labels={calendarLabels}
      >
        <ContributionGraphCalendar
          showWeekdays
          title="12주간의 예시 기여 그래프"
          role="slider"
          onFocus={() => setReading(true)}
          onBlur={() => setReading(false)}
          tabIndex={0}
          aria-label="기여 날짜"
          aria-valuemin={1}
          aria-valuemax={activities.length}
          aria-valuenow={index + 1}
          aria-valuetext={caption}
          className="rounded-md p-0.5 text-muted-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
          onKeyDown={(event) => {
            const steps: Record<string, number> = {
              ArrowRight: 1,
              ArrowLeft: -1,
              ArrowUp: 1,
              ArrowDown: -1,
              PageUp: 7,
              PageDown: -7,
              Home: -activities.length,
              End: activities.length,
            }
            if (
              event.ctrlKey ||
              event.metaKey ||
              event.altKey ||
              !Object.hasOwn(steps, event.key)
            )
              return
            event.preventDefault()
            move(index + steps[event.key])
          }}
        >
          {({ activity: day, dayIndex, weekIndex }) => (
            <ContributionGraphBlock
              activity={day}
              dayIndex={dayIndex}
              weekIndex={weekIndex}
              className="cursor-pointer transition-colors hover:stroke-foreground/60"
              style={{
                fill: palette?.[day.level],
                stroke:
                  day.date === activity.date ? "var(--foreground)" : undefined,
                strokeWidth: day.date === activity.date ? 1.5 : undefined,
              }}
              onClick={() =>
                select(activities.findIndex((item) => item.date === day.date))
              }
            >
              <title>{day.date + " · " + day.count + "회"}</title>
            </ContributionGraphBlock>
          )}
        </ContributionGraphCalendar>
      </ContributionGraph>
      <figcaption className="flex w-full items-center justify-between gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="하루 전"
          disabled={index === 0}
          onClick={() => move(index - 1)}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <span
          aria-live={reading ? "off" : "polite"}
          className="text-xs font-medium tabular-nums"
        >
          {caption}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="하루 뒤"
          disabled={index === activities.length - 1}
          onClick={() => move(index + 1)}
        >
          <ChevronRight aria-hidden />
        </Button>
      </figcaption>
    </figure>
  )
}

export function SecondaryDemo({
  slug,
  values,
  reduceMotion = false,
}: {
  reduceMotion?: boolean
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
      return <ChevronDemo duration={reduceMotion ? 0 : duration} />
    case "haptic":
      return <HapticDemo key={String(pattern)} pattern={pattern} />
    case "middle-truncation":
      return (
        <div className="grid w-full max-w-80 justify-items-center gap-1.5">
          {filenames.map((name) => (
            <div
              key={name}
              className="@container min-w-0"
              style={{ width }}
              title={name}
            >
              <Popover>
                <PopoverTrigger
                  className="flex w-full items-center gap-2 rounded-xl border border-border/75 bg-background p-2.5 text-start transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                  aria-label={name + " 전체 이름 보기"}
                >
                  <FileTextIcon
                    className="hidden size-4 shrink-0 text-muted-foreground @min-[9rem]:block"
                    aria-hidden
                  />
                  <MiddleTruncation
                    minEnd={6}
                    className="w-full flex-1 text-xs leading-5"
                    ellipsis={ellipsis}
                  >
                    {name}
                  </MiddleTruncation>
                </PopoverTrigger>
                <PopoverContent
                  aria-label="전체 파일 이름"
                  className="w-64 p-3 text-sm wrap-anywhere"
                >
                  {name}
                </PopoverContent>
              </Popover>
            </div>
          ))}
        </div>
      )
    case "github-contributions":
      return <ContributionDemo palette={palette} />
    default:
      return null
  }
}
