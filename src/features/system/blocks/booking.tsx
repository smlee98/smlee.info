"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { CalendarDays, Check, ChevronDown } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useStepFocus } from "@/hooks/use-step-focus"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Daylight } from "@/components/sml/daylight"

const start = new Date(2027, 0, 12)
const end = new Date(2027, 1, 28)
const times = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"]
const display = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "short",
})
type Booking = { date: Date; time: string }
export default function Example({
  onBook,
}: { onBook?: (slot: Booking) => void | Promise<void> } = {}) {
  const id = useId()
  const [date, setDate] = useState(() => new Date(start))
  const [time, setTime] = useState("")
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const { pending, run } = useSingleRequest()
  const [error, setError] = useState("")
  const heading = useRef<HTMLHeadingElement>(null)
  const available = (i: number) => (i + date.getDate()) % 3 !== 1
  const selected = display.format(date)
  useStepFocus(saved, heading)

  async function confirm(e: FormEvent) {
    e.preventDefault()
    const index = times.indexOf(time)
    if (index < 0 || !available(index) || pending) return
    setError("")
    const result = await run(() => onBook?.({ date: new Date(date), time }))
    if (!result) return
    if (!result.ok) {
      setError("예약하지 못했어요. 다시 시도해 주세요.")
      return
    }
    setSaved(true)
  }
  function choose(i: number) {
    if (available(i) && !pending) {
      setTime(times[i])
      setError("")
    }
  }
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="booking"
      className="@container mx-auto w-full max-w-[54rem] min-w-0"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-1 px-1">
        <h2
          tabIndex={-1}
          ref={heading}
          id={id + "-title"}
          className="flex scroll-mt-[var(--gallery-scroll-offset,4rem)] items-center gap-2 text-xl font-bold tracking-tight outline-none"
        >
          {saved && <Check size={20} aria-hidden />}
          {saved
            ? onBook
              ? "예약을 완료했어요"
              : "예약 시간을 선택했어요"
            : "팀 킥오프 예약"}
        </h2>
        <p className="text-sm text-muted-foreground">
          회의실 A · 30분 · 한국 시간
        </p>
      </header>
      {saved ? (
        <div className="grid justify-items-start gap-4 rounded-[20px] bg-card p-5">
          <p className="text-2xl font-semibold tabular-nums">
            {selected} · {time}
          </p>
          {!onBook && (
            <p className="text-sm text-muted-foreground">
              예시 예약이에요. 실제로 등록되지는 않아요.
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (onBook) setTime("")
              setSaved(false)
            }}
          >
            {onBook ? "다른 시간 예약" : "다시 선택"}
          </Button>
        </div>
      ) : (
        <form
          onSubmit={confirm}
          className="grid min-w-0 items-center gap-4 @min-[40rem]:grid-cols-[1.15fr_1fr] @min-[40rem]:gap-7"
        >
          <Daylight
            label="해를 움직여 시간 선택"
            value={time ? times.indexOf(time) : null}
            steps={times}
            disabled={pending}
            blocked={(i) => !available(i)}
            onChange={choose}
          >
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  disabled={pending}
                  aria-label={selected + " 날짜 변경"}
                  className="pointer-events-auto -mt-2 -ml-1.5 flex min-h-10 items-center gap-1 rounded-xl px-1.5 text-[15px] font-semibold hover:bg-white/15 focus-visible:outline-2"
                >
                  <CalendarDays size={16} aria-hidden />
                  {selected}
                  <ChevronDown size={15} aria-hidden />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="w-auto max-w-[calc(100vw-1.5rem)] rounded-2xl p-1.5"
              >
                <Calendar
                  selected={date}
                  defaultMonth={date}
                  timeZone="Asia/Seoul"
                  disabled={(d) =>
                    d < start || d > end || d.getDay() === 0 || d.getDay() === 6
                  }
                  onSelect={(d) => {
                    setOpen(false)
                    if (d.getTime() !== date.getTime()) {
                      setDate(d)
                      setTime("")
                      setError("")
                    }
                  }}
                  className="bg-transparent [&_td_button]:max-w-full"
                />
              </PopoverContent>
            </Popover>
          </Daylight>
          <div className="grid min-w-0 gap-3">
            <div className="flex items-baseline justify-between gap-1">
              <h3 className="font-semibold">시작 시간</h3>
              <span className="text-xs text-muted-foreground">
                해를 밀어 보세요
              </span>
            </div>
            <RadioGroup
              className="grid grid-cols-2 gap-2 @min-[18.5rem]:grid-cols-3"
              value={time}
              onValueChange={(value) => choose(times.indexOf(value))}
              aria-label="예약 시간"
              disabled={pending}
            >
              {times.map((slot, i) => (
                <label
                  key={slot}
                  className="relative flex min-h-12 min-w-0 cursor-pointer items-center justify-center gap-1 rounded-xl bg-card text-[15px] font-medium tabular-nums ring-1 ring-foreground/10 transition-[transform,background-color] duration-100 active:scale-[.97] has-[:disabled]:cursor-default has-[:disabled]:bg-transparent has-[:disabled]:text-muted-foreground has-[:disabled]:ring-0 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[[data-state=checked]]:bg-[var(--ui-solid,var(--primary))] has-[[data-state=checked]]:text-[var(--ui-action-fg,var(--primary-foreground))] has-[[data-state=checked]]:ring-0 motion-reduce:transition-none"
                >
                  <RadioGroupItem
                    className="absolute! inset-0! size-full! opacity-0!"
                    value={slot}
                    disabled={!available(i)}
                    aria-label={slot + (available(i) ? "" : " 마감")}
                  />
                  {slot === time && (
                    <Check size={13} strokeWidth={3} aria-hidden />
                  )}
                  <span className={available(i) ? "" : "line-through"}>
                    {slot}
                  </span>
                  {!available(i) && <span className="text-[10px]">마감</span>}
                </label>
              ))}
            </RadioGroup>
            <div
              role="status"
              className="flex min-h-10 flex-wrap items-center justify-center gap-x-2 text-sm font-medium tabular-nums"
            >
              {time ? (
                <>
                  <span>{selected}</span>
                  <b>
                    {time} –{" "}
                    {time.endsWith(":30")
                      ? String(Number(time.slice(0, 2)) + 1) + ":00"
                      : time.slice(0, 2) + ":30"}
                  </b>
                </>
              ) : (
                "시작 시간을 골라 주세요"
              )}
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={!time}
              loading={pending}
              className="h-12 w-full rounded-[15px] text-base"
            >
              시간 확정하기
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
