"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { CalendarDays, Check, Clock3, UsersRound } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useStepFocus } from "@/hooks/use-step-focus"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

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
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="booking"
      className="studio-block studio-block-padded max-w-[50rem]"
    >
      <header className="mb-4 flex min-w-0 flex-wrap items-center gap-3">
        <span className="studio-block-icon grid">
          {saved ? (
            <Check aria-hidden size={18} />
          ) : (
            <CalendarDays aria-hidden size={18} />
          )}
        </span>
        <div className="min-w-0 flex-1 basis-32">
          <h2
            tabIndex={-1}
            ref={heading}
            id={id + "-title"}
            className="scroll-mt-[var(--gallery-scroll-offset,4rem)] scroll-mb-20 text-base/5 font-semibold tracking-tight break-keep outline-none"
          >
            {saved
              ? onBook
                ? "예약을 완료했어요"
                : "예약 시간을 선택했어요"
              : "팀 킥오프 예약"}
          </h2>
          <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
            {saved ? selected + " · " + time : "함께 모일 시간을 골라요."}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
          <UsersRound aria-hidden size={15} />
          회의실 A
        </span>
      </header>
      {saved ? (
        <div className="grid gap-3">
          {!onBook && (
            <p className="text-sm text-muted-foreground">
              예시 예약이에요. 실제로 등록되지는 않아요.
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            className="justify-self-start"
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
          className="grid gap-3 rounded-2xl border border-border/70 bg-muted/35 p-2 @min-[36rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @min-[36rem]:p-3"
        >
          <div
            className="grid min-w-0 justify-items-center rounded-xl bg-card p-1"
            inert={pending || undefined}
          >
            <Calendar
              selected={date}
              defaultMonth={date}
              timeZone="Asia/Seoul"
              disabled={(d) =>
                d < start || d > end || d.getDay() === 0 || d.getDay() === 6
              }
              onSelect={(d) => {
                if (d.getTime() === date.getTime()) return
                setDate(d)
                setTime("")
                setError("")
              }}
              className="bg-transparent @max-[18rem]:p-0 [&_td_button]:max-w-full"
            />
          </div>
          <div className="grid min-w-0 content-center gap-2 p-2 @min-[36rem]:p-4">
            <div className="mb-1">
              <p className="text-xs text-muted-foreground">선택한 날짜</p>
              <h3 className="mt-1 text-base font-semibold">{selected}</h3>
            </div>
            <RadioGroup
              className="grid grid-cols-2 gap-1.5"
              value={time}
              onValueChange={(value) => {
                setTime(value)
                setError("")
              }}
              aria-label="예약 시간"
              disabled={pending}
            >
              {times.map((slot, i) => (
                <label
                  key={slot}
                  className="flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-card px-1.5 py-2 text-xs font-medium tabular-nums has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-muted/60 has-[:disabled]:text-muted-foreground has-[[data-state=checked]]:border-primary/65 has-[[data-state=checked]]:bg-primary/10"
                >
                  <RadioGroupItem
                    value={slot}
                    disabled={!available(i)}
                    aria-label={slot + (available(i) ? "" : " 마감")}
                  />
                  <span>
                    {slot}
                    {!available(i) && (
                      <span className="block text-[11px] text-muted-foreground">
                        마감
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </RadioGroup>
            <p className="my-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock3 aria-hidden size={14} />
              {time ? time + " 시작 · " : ""}30분 · 한국 시간
            </p>
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={!time}
              loading={pending}
              className="w-full"
            >
              시간 확정하기
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
