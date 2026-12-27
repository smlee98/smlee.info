"use client"

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { differenceInCalendarDays, format, parseISO } from "date-fns"
import { CalendarDays, Clock3 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar, type DateRange } from "@/components/ui/calendar"
import { temporalError } from "@/components/ui/date-time-value"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

function parse(value: string) {
  return value && !temporalError("date", value) ? parseISO(value) : undefined
}

type FieldProps = ComponentProps<"input"> & {
  label: string
  picker?: boolean
  locale?: string
  timeZone?: string
}
type Bounds = Pick<FieldProps, "min" | "max" | "step"> & {
  stepBase?: string | number
}

const clockParts = (length: number) =>
  Array.from({ length }, (_, i) => String(i).padStart(2, "0"))

function focusCalendarDay(event: Event) {
  const panel = event.currentTarget as HTMLElement | null
  const day = panel?.querySelector<HTMLButtonElement>(
    '[data-day][tabindex="0"]'
  )
  if (!day) return
  event.preventDefault()
  day.focus()
}

function ClockPicker({
  initial,
  bounds,
  onSelect,
}: {
  initial: string
  bounds: Bounds
  onSelect: (value: string) => void
}) {
  const minutes = clockParts(60)
  const hours = clockParts(24).map((value) => ({
    value,
    minutes: minutes.filter(
      (minute) => !temporalError("time", value + ":" + minute, bounds)
    ),
  }))
  const hourHint = initial.slice(0, 2) || "09"
  const minuteHint = initial.slice(3, 5) || "00"
  const [selection, select] = useState({ hour: hourHint, minute: minuteHint })
  const hour =
    hours.find(
      ({ value, minutes }) => value === selection.hour && minutes.length
    ) ?? hours.find(({ minutes }) => minutes.length)
  const minute = hour?.minutes.includes(selection.minute)
    ? selection.minute
    : hour?.minutes[0]
  return (
    <div className="grid gap-3 p-0.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold tracking-tight">시간 선택</p>
        <span className="text-xs text-muted-foreground">24시간제</span>
      </div>
      {!hour || minute === undefined ? (
        <p className="text-sm break-keep text-muted-foreground">
          선택할 수 있는 시·분이 없어요. 입력란에 직접 입력해 주세요.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <Select
              value={hour.value}
              onValueChange={(value) => select({ hour: value, minute })}
            >
              <SelectTrigger
                aria-label="시"
                className="w-full font-medium tabular-nums"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="max-h-[min(16rem,var(--radix-select-content-available-height))] min-w-24 tabular-nums"
              >
                {hours.map(({ value, minutes }) => (
                  <SelectItem
                    key={value}
                    value={value}
                    disabled={!minutes.length}
                  >
                    {value}시
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span aria-hidden className="text-muted-foreground">
              :
            </span>
            <Select
              value={minute}
              onValueChange={(value) =>
                select({ hour: hour.value, minute: value })
              }
            >
              <SelectTrigger
                aria-label="분"
                className="w-full font-medium tabular-nums"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent
                position="popper"
                className="max-h-[min(16rem,var(--radix-select-content-available-height))] min-w-24 tabular-nums"
              >
                {minutes.map((value) => (
                  <SelectItem
                    key={value}
                    value={value}
                    disabled={!hour.minutes.includes(value)}
                  >
                    {value}분
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            onClick={() => onSelect(hour.value + ":" + minute)}
          >
            적용
          </Button>
        </>
      )}
    </div>
  )
}

function TemporalField({
  kind,
  label,
  id,
  picker = true,
  locale,
  timeZone,
  ref,
  form,
  value,
  defaultValue,
  min,
  max,
  step,
  disabled,
  readOnly,
  onChange,
  onBlur,
  onInvalid,
  inputMode,
  placeholder,
  ...props
}: FieldProps & { kind: "date" | "time" }) {
  const generated = useId()
  const inputId = id ?? generated
  const node = useRef<HTMLInputElement | null>(null)
  const [open, setOpen] = useState(false)
  const [snapshot, setSnapshot] = useState("")
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState("")
  const bounds = { min, max, step, stepBase: String(defaultValue ?? "") }
  const date = kind === "date"
  const triggerLabel = date ? "달력 열기" : "시간 선택 열기"
  const Icon = date ? CalendarDays : Clock3

  useLayoutEffect(() => {
    const input = node.current
    if (!input) return
    const update = () =>
      input.setCustomValidity(
        temporalError(kind, input.value, {
          min,
          max,
          step,
          stepBase: String(defaultValue ?? ""),
        })
      )
    update()
    const owner = input.form
    let resetTimer: number | undefined
    const reset = (event: Event) => {
      // Native reset may restore the value after listener microtasks have run.
      window.clearTimeout(resetTimer)
      resetTimer = window.setTimeout(() => {
        if (event.defaultPrevented) return
        update()
        setTouched(false)
        setError("")
      }, 0)
    }
    owner?.addEventListener("reset", reset)
    return () => {
      window.clearTimeout(resetTimer)
      owner?.removeEventListener("reset", reset)
    }
  }, [kind, min, max, step, value, defaultValue, form])

  function choose(next: string) {
    const input = node.current
    if (!input || input.disabled || input.readOnly) return
    // Native setter bypasses React's value tracker; the input event then
    // travels through the same public onChange path as typing and paste.
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )?.set
    setter?.call(input, next)
    input.dispatchEvent(new Event("input", { bubbles: true }))
    setOpen(false)
  }

  const feedback =
    (touched &&
      (value === undefined
        ? error
        : temporalError(kind, String(value), bounds))) ||
    ""
  return (
    <div data-slot={kind + "-field"} className="grid min-w-0 gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium">
          {label}
        </label>
      )}
      <div className="relative min-w-0">
        <Input
          {...props}
          type="text"
          id={inputId}
          form={form}
          value={value}
          defaultValue={defaultValue}
          inputMode={inputMode}
          placeholder={placeholder ?? (date ? "YYYY-MM-DD" : "HH:MM")}
          disabled={disabled}
          readOnly={readOnly}
          ref={(element) => {
            node.current = element
            if (typeof ref === "function") return ref(element)
            if (ref) ref.current = element
          }}
          className={[
            "tabular-nums",
            date && "tracking-[0.015em]",
            picker && !disabled && !readOnly && "pe-11",
            props.className,
          ]
            .filter(Boolean)
            .join(" ")}
          aria-invalid={feedback ? true : props["aria-invalid"]}
          aria-describedby={
            [props["aria-describedby"], feedback && inputId + "-error"]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onKeyDown={(e) => {
            props.onKeyDown?.(e)
            if (
              e.defaultPrevented ||
              date ||
              disabled ||
              readOnly ||
              e.nativeEvent.isComposing ||
              e.altKey ||
              e.ctrlKey ||
              e.metaKey ||
              e.shiftKey ||
              (e.key !== "ArrowUp" && e.key !== "ArrowDown")
            )
              return

            // Match the text field's bounds and step without involving the user's timezone.
            const current = e.currentTarget.value
            const interval = Number(step ?? 60)
            if (
              !/^\d{2}:\d{2}$/.test(current) ||
              interval < 60 ||
              interval % 60
            )
              return
            const [h, m] = current.split(":").map(Number)
            if (h > 23 || m > 59) return
            e.preventDefault()
            const minutes =
              h * 60 + m + (e.key === "ArrowUp" ? interval : -interval) / 60
            if (minutes < 0 || minutes >= 1440) return
            const next = [Math.floor(minutes / 60), minutes % 60]
              .map((part) => String(part).padStart(2, "0"))
              .join(":")
            if (!temporalError(kind, next, bounds)) choose(next)
          }}
          onChange={(e) => {
            const next = temporalError(kind, e.currentTarget.value, bounds)
            e.currentTarget.setCustomValidity(next)
            setError(next)
            onChange?.(e)
          }}
          onBlur={(e) => {
            setTouched(true)
            setError(temporalError(kind, e.currentTarget.value, bounds))
            onBlur?.(e)
          }}
          onInvalid={(e) => {
            setTouched(true)
            setError(temporalError(kind, e.currentTarget.value, bounds))
            onInvalid?.(e)
          }}
        />
        {picker && !disabled && !readOnly && (
          <Popover
            open={open}
            onOpenChange={(next) => {
              if (next) setSnapshot(node.current?.value ?? "")
              setOpen(next)
            }}
          >
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute end-0.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-label={triggerLabel}
              >
                <Icon />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className={
                date
                  ? "max-h-(--radix-popover-content-available-height) w-72 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-[20px] p-0.5"
                  : "w-56 rounded-[20px] p-3"
              }
              aria-label={date ? "날짜 선택" : "시간 선택"}
              onOpenAutoFocus={date ? focusCalendarDay : undefined}
            >
              {date ? (
                <Calendar
                  locale={locale}
                  timeZone={timeZone}
                  selected={parse(snapshot)}
                  defaultMonth={parse(snapshot) ?? parse(String(min ?? ""))}
                  disabled={(day) =>
                    Boolean(
                      temporalError(kind, format(day, "yyyy-MM-dd"), bounds)
                    )
                  }
                  onSelect={(day) => choose(format(day, "yyyy-MM-dd"))}
                />
              ) : (
                <ClockPicker
                  initial={
                    temporalError(kind, snapshot, { step: "any" })
                      ? ""
                      : snapshot
                  }
                  bounds={bounds}
                  onSelect={choose}
                />
              )}
            </PopoverContent>
          </Popover>
        )}
      </div>
      {feedback && (
        <p
          id={inputId + "-error"}
          className="text-xs text-red-700 dark:text-red-300"
        >
          {feedback}
        </p>
      )}
    </div>
  )
}

export function DateField(props: FieldProps) {
  return <TemporalField {...props} kind="date" />
}

export function TimeField(props: FieldProps) {
  return <TemporalField {...props} kind="time" />
}

function EditableDate({
  value,
  onValueChange,
  ...props
}: Omit<FieldProps, "value" | "onChange"> & {
  value: string
  onValueChange: (value: string) => void
}) {
  const [draft, setDraft] = useState({ previous: value, text: value })
  if (draft.previous !== value) setDraft({ previous: value, text: value })
  return (
    <DateField
      {...props}
      value={draft.previous === value ? draft.text : value}
      onChange={(event) => {
        const text = event.target.value
        setDraft({ previous: value, text })
        if (!temporalError("date", text, props)) onValueChange(text)
      }}
    />
  )
}

export function DatePicker({
  value,
  onValueChange,
  label = "날짜",
  ...props
}: Pick<
  FieldProps,
  | "name"
  | "min"
  | "max"
  | "disabled"
  | "readOnly"
  | "aria-label"
  | "locale"
  | "timeZone"
  | "className"
> & {
  value: string
  onValueChange: (value: string) => void
  label?: string
}) {
  return (
    <EditableDate
      {...props}
      value={value}
      onValueChange={onValueChange}
      label={label}
    />
  )
}

export function DateRangePicker({
  defaultMonth,
  value,
  onValueChange,
  label,
}: {
  defaultMonth?: Date
  value: DateRange | undefined
  onValueChange: (range: DateRange | undefined) => void
  label?: string
}) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState<Date>()
  const [point, setPoint] = useState<Date>()
  const preview = value && !value.to ? point : undefined
  const last = value?.to ?? preview
  const length =
    last && value
      ? Math.abs(differenceInCalendarDays(last, value.from)) + 1
      : null
  const text = value
    ? [value.from, value.to]
        .filter((date): date is Date => Boolean(date))
        .map((day) => format(day, "yyyy.MM.dd"))
        .join(" – ")
    : "기간 선택"
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setPoint(undefined)
        if (next) setMonth(value?.from ?? defaultMonth)
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={label && label + ": " + text}
          className="h-auto min-h-10 max-w-full min-w-0 whitespace-normal"
        >
          <CalendarDays />
          <span className="min-w-0">{text}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        aria-label={label ?? "기간 선택"}
        className="max-h-(--radix-popover-content-available-height) w-72 max-w-[calc(100vw-1rem)] gap-0 overflow-y-auto overscroll-contain rounded-[20px] p-0.5"
        onOpenAutoFocus={focusCalendarDay}
      >
        <div className="grid grid-cols-2 items-start gap-2 border-b border-border/70 px-2.5 pt-2.5 pb-3">
          <EditableDate
            picker={false}
            label="시작일"
            value={value ? format(value.from, "yyyy-MM-dd") : ""}
            onValueChange={(valueText) => {
              const from = parse(valueText)
              if (from) setMonth(from)
              onValueChange(
                from
                  ? {
                      from,
                      to: value?.to && value.to >= from ? value.to : undefined,
                    }
                  : undefined
              )
            }}
          />
          <EditableDate
            picker={false}
            label="종료일"
            disabled={!value}
            min={value ? format(value.from, "yyyy-MM-dd") : undefined}
            value={value?.to ? format(value.to, "yyyy-MM-dd") : ""}
            onValueChange={(valueText) => {
              if (!value) return
              const day = parse(valueText)
              if (day) setMonth(day)
              if (!day || day >= value.from)
                onValueChange({ from: value.from, to: day })
            }}
          />
        </div>
        <div
          className="px-3 pt-2 text-xs font-medium text-muted-foreground tabular-nums"
          role="status"
        >
          {!value
            ? "시작일을 선택해 주세요."
            : length
              ? (preview ? "선택 중 · " : "선택 기간 · ") + length + "일"
              : "종료일을 선택해 주세요."}
        </div>
        <Calendar
          mode="range"
          previewEnd={preview}
          onDayPreview={setPoint}
          month={month}
          onMonthChange={setMonth}
          selected={value}
          onSelect={(range) => {
            setPoint(undefined)
            onValueChange(range)
            if (range.to) setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
