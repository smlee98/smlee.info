"use client"

import { useId, useState } from "react"
import { addDays, format, parseISO, startOfDay } from "date-fns"
import { CalendarDays } from "lucide-react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { Button } from "./button"
import { Calendar, type DateRange } from "./calendar"
import styles from "./date-picker.module.css"
import { Input } from "./input"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"

type DatePickerProps = {
  label: string
  min?: Date
  max?: Date
  disabled?: (date: Date) => boolean
} & (
  | {
      mode?: "single"
      value?: Date
      onChange: (value: Date | undefined) => void
    }
  | {
      mode: "range"
      value?: DateRange
      onChange: (value: DateRange | undefined) => void
    }
)

const display = (date?: Date) => (date ? format(date, "yyyy-MM-dd") : "")

function parse(text: string) {
  const match = text.trim().match(/^(\d{4})([-./]?)(\d{2})\2(\d{2})$/)
  if (!match || match[1] === "0000") return
  const date = parseISO([match[1], match[3], match[4]].join("-"))
  if (!Number.isNaN(date.getTime())) return date
}

function DatePicker(props: DatePickerProps) {
  const { label, min, max, disabled } = props
  const range = props.mode === "range"
  const current =
    props.mode === "range" ? props.value : props.value && { from: props.value }
  const id = useId()
  const [draft, setDraft] = useState<{ from: string; to: string }>()
  const [error, setError] = useState<string>()
  const [open, setOpen] = useState(false)
  const [selection, setSelection] = useState<DateRange>()
  const text = draft ?? {
    from: display(current?.from),
    to: display(current?.to),
  }
  const outside = (date: Date) =>
    (min && date < startOfDay(min)) || (max && date > startOfDay(max))

  function validate() {
    const from = parse(text.from)
    const to = parse(text.to)
    if (!text.from.trim() && !text.to.trim()) return {}
    if (range && (!text.from.trim() || !text.to.trim()))
      return { error: "시작일과 종료일을 모두 입력해 주세요." }
    if (!from || (range && !to))
      return { error: "날짜를 확인해 주세요. 예시 2028-02-29" }
    if (to && from > to)
      return { error: "종료일은 시작일과 같거나 이후여야 해요." }
    if (outside(from) || (to && outside(to)))
      return {
        error:
          min && max
            ? `${display(min)}부터 ${display(max)}까지 선택할 수 있어요.`
            : "선택할 수 없는 날짜예요.",
      }
    if (disabled?.(from) || (to && disabled?.(to)))
      return { error: "선택할 수 없는 날짜예요." }
    if (to && disabled) {
      for (let day = addDays(from, 1); day < to; day = addDays(day, 1)) {
        if (disabled(day))
          return { error: "기간에 선택할 수 없는 날짜가 포함돼 있어요." }
      }
    }
    return { value: { from, to } }
  }

  function commit(next?: DateRange) {
    if (props.mode === "range") props.onChange(next)
    else props.onChange(next?.from)
    setDraft(undefined)
    setError(undefined)
    setOpen(false)
  }

  function submit() {
    if (!draft) return
    const result = validate()
    if (result.error) setError(result.error)
    else commit(result.value)
  }

  function cancel() {
    setDraft(undefined)
    setError(undefined)
    setOpen(false)
  }

  function field(key: "from" | "to") {
    const name = key === "from" ? "시작일" : "종료일"
    const control = (
      <div className={styles.input}>
        <Input
          id={id + key}
          aria-label={range ? label + " " + name : label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id : undefined}
          placeholder="YYYY-MM-DD"
          inputMode="numeric"
          autoComplete="off"
          value={text[key]}
          onChange={(event) => {
            setDraft({ ...text, [key]: event.currentTarget.value })
            setError(undefined)
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === "Enter") {
              event.preventDefault()
              submit()
            }
            if (event.key === "Escape" && draft) {
              event.preventDefault()
              cancel()
            }
          }}
        />
        {(!range || key === "to") && (
          <PopoverTrigger asChild>
            <Button
              type="button"
              size="icon-sm"
              className={styles.trigger}
              aria-label={label + " 달력 열기"}
            >
              <CalendarDays aria-hidden />
            </Button>
          </PopoverTrigger>
        )}
      </div>
    )
    return (
      <div className={styles.field}>
        {range && <label htmlFor={id + key}>{name}</label>}
        {key === "to" || !range ? (
          <PopoverPrimitive.Anchor asChild>{control}</PopoverPrimitive.Anchor>
        ) : (
          control
        )}
      </div>
    )
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          cancel()
          return
        }
        setSelection(draft ? (validate().value ?? current) : current)
        setOpen(true)
      }}
    >
      <div
        data-slot="date-picker"
        className={styles.picker}
        role="group"
        aria-label={label}
        onBlur={(event) => {
          if (!open && !event.currentTarget.contains(event.relatedTarget))
            submit()
        }}
      >
        <div className={styles.fields} data-range={range}>
          {field("from")}
          {range && field("to")}
        </div>
        {error && (
          <div id={id} role="alert" className={styles.error}>
            {error}
          </div>
        )}
      </div>
      <PopoverContent
        className={styles.panel}
        data-range={range}
        aria-label={label + " 달력"}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          event.preventDefault()
          if (
            event.target instanceof Element &&
            event.target.closest("[data-calendar-months]")
          )
            return
          cancel()
        }}
      >
        {range ? (
          <div className={styles.calendarWindow}>
            <Calendar
              mode="range"
              label={label}
              selected={selection}
              onSelect={setSelection}
              defaultMonth={selection?.from ?? min}
              min={min}
              max={max}
              disabled={disabled}
              autoFocus
            />
          </div>
        ) : (
          <Calendar
            label={label}
            selected={selection?.from}
            onSelect={(from) => commit({ from })}
            defaultMonth={selection?.from ?? min}
            min={min}
            max={max}
            disabled={disabled}
            autoFocus
          />
        )}
        {range && (
          <div className={styles.actions}>
            <Button
              type="button"
              variant="weak"
              color="dark"
              size="sm"
              onClick={cancel}
            >
              취소
            </Button>
            <Button
              type="button"
              variant="weak"
              size="sm"
              disabled={!selection?.to}
              onClick={() => commit(selection)}
            >
              적용
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker, type DatePickerProps }
