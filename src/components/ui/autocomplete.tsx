"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { ChevronDown, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  filterItems,
  ListBox,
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
}: Props & { mode: "input" | "trigger" }) {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const composing = useRef(false)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState("")
  const filtered = filterItems(items, query)
  const enabled = filtered.filter((x) => !x.disabled)
  const shown = items
    .filter((item) => value.includes(item.value))
    .map((item) => item.label)
    .concat(value.filter((v) => !items.some((item) => item.value === v)))
    .join(", ")
  const selected = enabled.find((x) => x.value === active)
  function choose(next: string[]) {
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
      setOpen(false)
      setQuery("")
      return
    }
    if (event.key === "Enter" && open) {
      event.preventDefault()
      if (selected)
        choose(
          multiple
            ? value.includes(selected.value)
              ? value.filter((x) => x !== selected.value)
              : [...value, selected.value]
            : [selected.value]
        )
      else if (allowsCustomValue && query.trim() && !loading) {
        const text = query.trim()
        choose(multiple ? Array.from(new Set([...value, text])) : [text])
        if (multiple) setQuery("")
      }
      return
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    setOpen(true)
    const index = enabled.findIndex((x) => x.value === active)
    if (!enabled.length) return
    const next =
      enabled[
        event.key === "ArrowDown"
          ? (index + 1) % enabled.length
          : (index < 1 ? enabled.length : index) - 1
      ]
    setActive(next.value)
    requestAnimationFrame(() =>
      document
        .getElementById(id + "-" + next.value)
        ?.scrollIntoView({ block: "nearest" })
    )
  }
  const input = (
    <Input
      role="combobox"
      ref={field}
      disabled={disabled}
      aria-label={mode === "input" ? label : label + " 검색"}
      aria-autocomplete="list"
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      aria-activedescendant={
        open && selected ? id + "-" + selected.value : undefined
      }
      placeholder={mode === "input" ? shown || label + " 검색" : "검색어 입력"}
      value={query}
      className={mode === "input" && value.length ? "pe-11" : undefined}
      onCompositionStart={() => {
        composing.current = true
      }}
      onCompositionEnd={(e) => {
        composing.current = false
        setQuery(e.currentTarget.value)
        setActive("")
        setOpen(true)
      }}
      onChange={(e) => {
        setQuery(e.target.value)
        setActive("")
        if (!composing.current) setOpen(true)
      }}
      onKeyDown={key}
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
          setOpen(next)
          if (!next) {
            setQuery("")
            setActive("")
          }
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
          className="grid w-64 gap-1 rounded-2xl p-1.5"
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
          <ListBox
            listId={id}
            items={loading ? [] : filtered}
            emptyMessage={loading ? "" : undefined}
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
      {mode === "input" && value.length > 0 && !disabled && (
        <button
          type="button"
          className="absolute end-1 bottom-0.5 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
          aria-label={label + " 선택 지우기"}
          onClick={() => {
            onValueChange([])
            setQuery("")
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
