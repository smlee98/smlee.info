"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { Check, ChevronDown, X } from "lucide-react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { Button } from "./button"
import { SearchEmpty } from "./empty-state"
import { Input } from "./input"
import styles from "./options.module.css"
import { Popover, PopoverContent } from "./popover"

function ComboBox({
  label,
  options,
  values,
  onChange,
  multiple = false,
  allowCreate = false,
  pending = false,
  defaultQuery = "",
}: {
  label: string
  options: string[]
  values: string[]
  onChange: (values: string[]) => void
  multiple?: boolean
  allowCreate?: boolean
  pending?: boolean
  defaultQuery?: string
}) {
  const id = React.useId()
  const anchor = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const list = React.useRef<HTMLDivElement | null>(null)
  const [listId, setListId] = React.useState<string>()
  const attachList = React.useCallback((element: HTMLDivElement | null) => {
    list.current = element
    setListId(element?.id)
  }, [])
  const composing = React.useRef(false)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState(defaultQuery)
  const [index, setIndex] = React.useState(0)
  const term = query.trim().normalize("NFC")
  const matches = options.filter((value) =>
    value.normalize("NFC").toLowerCase().includes(term.toLowerCase())
  )
  const custom =
    allowCreate && term && !options.includes(term) && !values.includes(term)
  const items = pending ? [] : custom ? [...matches, term] : matches
  const active = Math.min(index, items.length - 1)
  const empty = pending ? (
    <span role="status">찾고 있어요.</span>
  ) : (
    <SearchEmpty />
  )

  function openList(fromEnd = false) {
    if (open) return
    const selected = !multiple && !query ? items.indexOf(values[0]) : -1
    setIndex(
      selected >= 0 ? selected : fromEnd ? Math.max(0, items.length - 1) : 0
    )
    if (selected >= 0) input.current?.select()
    setOpen(true)
  }

  React.useLayoutEffect(() => {
    if (open && active >= 0)
      list.current
        ?.querySelectorAll<HTMLElement>('[role="option"]')
        [active]?.scrollIntoView({ block: "nearest" })
  }, [active, open, query])

  function choose(value: string) {
    if (!values.includes(value))
      onChange(multiple ? [...values, value] : [value])
    setQuery("")
    setIndex(0)
    setOpen(false)
    input.current?.focus()
  }

  function keyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (
      event.nativeEvent.isComposing ||
      event.nativeEvent.keyCode === 229 ||
      composing.current
    )
      return
    const key = event.key
    if (key === "Tab" || key === "Escape") {
      setOpen(false)
      return
    }
    if (key === "Enter" && open) {
      event.preventDefault()
      if (active >= 0) choose(items[active])
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault()
      if (!open) {
        openList(key === "ArrowUp")
        return
      }
      setIndex(
        Math.min(
          Math.max(0, items.length - 1),
          Math.max(0, active + (key === "ArrowDown" ? 1 : -1))
        )
      )
    }
  }

  return (
    <div className={styles.combo}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Anchor asChild>
          <div ref={anchor} className={styles.anchor}>
            <Input
              ref={input}
              role="combobox"
              aria-label={label}
              autoComplete="off"
              aria-expanded={open}
              aria-autocomplete="list"
              aria-controls={open ? listId : undefined}
              aria-activedescendant={
                open && active >= 0 ? id + "-" + active : undefined
              }
              placeholder={label}
              value={query || (!multiple ? values[0] : "") || ""}
              onClick={() => openList()}
              onChange={(event) => {
                if (!multiple && values.length) onChange([])
                setQuery(event.target.value)
                setIndex(0)
                setOpen(true)
              }}
              onCompositionStart={() => {
                composing.current = true
              }}
              onCompositionEnd={() => {
                composing.current = false
              }}
              onKeyDown={keyDown}
            />
            {query || (!multiple && values.length) ? (
              <Button
                type="button"
                aria-label="지우기"
                onClick={() => {
                  setQuery("")
                  setIndex(0)
                  if (!multiple && values.length) onChange([])
                  input.current?.focus()
                  setOpen(true)
                }}
              >
                <X size={17} aria-hidden />
              </Button>
            ) : (
              <Button
                type="button"
                aria-label={open ? "목록 닫기" : "목록 열기"}
                onClick={() => {
                  input.current?.focus()
                  setOpen(!open)
                }}
              >
                <ChevronDown size={18} aria-hidden />
              </Button>
            )}
          </div>
        </PopoverPrimitive.Anchor>
        <PopoverContent
          className={styles.popup}
          align="start"
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (anchor.current?.contains(event.target as Node))
              event.preventDefault()
          }}
        >
          <CommandPrimitive shouldFilter={false} label={label}>
            <CommandPrimitive.List
              label={label}
              ref={attachList}
              aria-multiselectable={multiple || undefined}
            >
              {items.map((value, i) => (
                <button
                  type="button"
                  key={value}
                  id={id + "-" + i}
                  tabIndex={-1}
                  role="option"
                  aria-selected={values.includes(value)}
                  data-active={i === active}
                  className={styles.option}
                  onPointerMove={() => setIndex(i)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(value)}
                >
                  {custom && value === term ? "‘" + value + "’ 추가" : value}
                  {values.includes(value) && <Check aria-hidden size={18} />}
                </button>
              ))}
            </CommandPrimitive.List>
          </CommandPrimitive>
          {!items.length && empty}
        </PopoverContent>
      </Popover>
      {!open && term && !items.length && (
        <div className={styles.empty}>{empty}</div>
      )}
      {multiple && (
        <div className={styles.values}>
          {values.map((value) => (
            <Button
              key={value}
              type="button"
              variant="weak"
              color="dark"
              size="sm"
              aria-label={value + " 선택 해제"}
              onClick={() => {
                input.current?.focus()
                onChange(values.filter((item) => item !== value))
              }}
            >
              {value}
              <X aria-hidden size={15} />
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}

export { ComboBox }
