"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { ChevronDown, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  filterItems,
  ListBox,
  optionId,
  revealOption,
  type ListBoxItem,
} from "@/components/ui/list-box"
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type Props = {
  label: string
  items: readonly ListBoxItem[]
  value: readonly string[]
  onValueChange: (value: string[]) => void
  multiple?: boolean
  name?: string
  allowsCustomValue?: boolean
  disabled?: boolean
  loading?: boolean
  /** An empty string lets an input provide its own inline empty state. */
  emptyMessage?: string
  /** Receive committed input (not intermediate IME composition) for remote results. */
  onQueryChange?: (query: string) => void
  /** Invalidate remote matches without starting a search for a partial syllable. */
  onQueryCompositionStart?: () => void
  filterMode?: "local" | "remote"
  "aria-invalid"?: boolean
  "aria-describedby"?: string
}
function Picker({
  mode,
  label,
  items,
  value,
  onValueChange,
  multiple,
  name,
  allowsCustomValue = false,
  disabled = false,
  loading = false,
  emptyMessage,
  onQueryChange,
  onQueryCompositionStart,
  filterMode = "local",
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}: Props & { mode: "input" | "trigger" }) {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const composing = useRef(false)
  const [requestedOpen, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState("")
  const [customError, setCustomError] = useState("")
  const filtered = filterMode === "remote" ? items : filterItems(items, query)
  const open =
    requestedOpen &&
    (mode === "trigger" ||
      emptyMessage !== "" ||
      Boolean(filtered.length || loading || customError))
  const enabled = filtered.filter((x) => !x.disabled)
  const shown = items
    .filter((item) => value.includes(item.value))
    .map((item) => item.label)
    .concat(value.filter((v) => !items.some((item) => item.value === v)))
    .join(", ")
  const selected = loading ? undefined : enabled.find((x) => x.value === active)
  const close = () => {
    setOpen(false)
    setActive("")
    if (mode === "trigger") setQuery("")
  }
  function choose(next: string[]) {
    setCustomError("")
    onValueChange(next)
    if (!multiple) {
      setOpen(false)
      setQuery("")
      setActive("")
    }
  }
  function key(event: KeyboardEvent<HTMLInputElement>) {
    if (
      composing.current ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229
    )
      return
    if (event.key === "Escape" && open) {
      event.preventDefault()
      close()
      event.stopPropagation()
      return
    }
    if (
      event.key === "Enter" &&
      (open || (allowsCustomValue && query.trim()))
    ) {
      event.preventDefault()
      if (loading) return
      const exact = filtered.find(
        (item) =>
          item.label.normalize().toLocaleLowerCase() ===
          query.trim().normalize().toLocaleLowerCase()
      )
      const option = selected ?? exact
      if (option && !option.disabled)
        choose(
          multiple
            ? value.includes(option.value)
              ? value.filter((x) => x !== option.value)
              : [...value, option.value]
            : [option.value]
        )
      else if (!option && allowsCustomValue && query.trim()) {
        const text = query.trim()
        const reserved = items.find((item) => item.value === text)
        if (reserved) {
          setCustomError(
            "‘" +
              reserved.label +
              "’과 구별할 수 있는 다른 이름을 입력해 주세요."
          )
          setOpen(true)
          return
        }
        choose(multiple ? Array.from(new Set([...value, text])) : [text])
        if (multiple) setQuery("")
      }
      return
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    setOpen(true)
    const index = enabled.findIndex((x) => x.value === active)
    if (loading || !enabled.length) return
    const next =
      enabled[
        event.key === "ArrowDown"
          ? (index + 1) % enabled.length
          : (index < 1 ? enabled.length : index) - 1
      ]
    setActive(next.value)
    requestAnimationFrame(() => {
      const list = document.getElementById(id)
      const row = document.getElementById(optionId(id, next.value))
      if (list && row) revealOption(list, row)
    })
  }
  const input = (
    <Input
      role="combobox"
      ref={field}
      disabled={disabled}
      aria-label={mode === "input" ? label : label + " 검색"}
      aria-autocomplete="list"
      aria-invalid={open && customError ? true : invalid}
      aria-describedby={open && customError ? id + "-error" : describedBy}
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      aria-activedescendant={
        open && selected ? optionId(id, selected.value) : undefined
      }
      placeholder={mode === "input" ? shown || label + " 검색" : "검색어 입력"}
      value={query}
      className={
        mode === "input" && (value.length || query) ? "pe-11" : undefined
      }
      onCompositionStart={() => {
        composing.current = true
        setActive("")
        onQueryCompositionStart?.()
      }}
      onCompositionEnd={(e) => {
        composing.current = false
        setQuery(e.currentTarget.value)
        onQueryChange?.(e.currentTarget.value)
        setActive("")
        setOpen(true)
      }}
      onChange={(e) => {
        setCustomError("")
        setQuery(e.target.value)
        setActive("")
        if (!composing.current) {
          onQueryChange?.(e.target.value)
          setOpen(true)
        }
      }}
      onKeyDown={key}
      onClick={() => {
        if (mode === "input") setOpen(true)
      }}
    />
  )
  return (
    <div className="relative grid w-full max-w-64 gap-1.5">
      {name &&
        value.map((item) => (
          <input key={item} type="hidden" name={name} value={item} />
        ))}
      <span className="text-sm font-medium">{label}</span>
      <Popover
        open={open}
        onOpenChange={(next) => {
          if (next) setOpen(true)
          else close()
        }}
      >
        {mode === "input" ? (
          <PopoverAnchor asChild>{input}</PopoverAnchor>
        ) : (
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              disabled={disabled}
              className="justify-between"
              aria-label={label}
            >
              <span className="truncate">{shown || "선택해 주세요"}</span>
              <ChevronDown />
            </Button>
          </PopoverTrigger>
        )}
        <PopoverContent
          align="start"
          collisionPadding={12}
          className="grid max-h-(--radix-popover-content-available-height) w-64 max-w-[calc(100vw_-_1.5rem)] gap-1 overflow-y-auto overscroll-contain rounded-2xl p-1.5"
          onEscapeKeyDown={(event) => {
            if (composing.current || event.isComposing) event.preventDefault()
          }}
          onOpenAutoFocus={
            mode === "input" ? (e) => e.preventDefault() : undefined
          }
          onCloseAutoFocus={
            mode === "input" ? (e) => e.preventDefault() : undefined
          }
          onInteractOutside={(e) => {
            if (mode === "input" && e.target === field.current)
              e.preventDefault()
          }}
        >
          {mode === "trigger" && (
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground"
              />
              <div className="[&_input]:ps-8">{input}</div>
            </div>
          )}
          {loading && (
            <p
              role="status"
              className="px-2.5 py-2 text-sm text-muted-foreground"
            >
              선택지를 불러오고 있어요
            </p>
          )}
          {customError && (
            <p
              id={id + "-error"}
              role="alert"
              className="px-2.5 py-2 text-xs/5 wrap-anywhere break-keep text-(--ui-error-text,var(--destructive))"
            >
              {customError}
            </p>
          )}
          <ListBox
            listId={id}
            items={loading ? [] : filtered}
            highlight={query}
            emptyMessage={loading || customError ? "" : emptyMessage}
            label={label}
            value={value}
            onValueChange={choose}
            multiple={multiple}
            active={active}
            onActivate={setActive}
            focusable={false}
          />
        </PopoverContent>
      </Popover>
      {mode === "input" && (value.length > 0 || !!query) && !disabled && (
        <button
          type="button"
          className="absolute end-0.5 bottom-0.5 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-9"
          aria-label={label + " 선택 지우기"}
          onClick={() => {
            setCustomError("")
            onValueChange([])
            setQuery("")
            close()
            field.current?.focus()
          }}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
export function Autocomplete(props: Props) {
  return <Picker mode="trigger" {...props} />
}
export function Combobox(props: Props) {
  return <Picker mode="input" {...props} />
}

export function MultiSelect(props: Omit<Props, "multiple">) {
  return <Autocomplete {...props} multiple />
}
