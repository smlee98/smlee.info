"use client"

import { useId, useRef, type ComponentProps } from "react"
import { Search, X } from "lucide-react"

import styles from "./collections.module.css"
import { Button, Checkbox, Input, RadioGroup, RadioGroupItem } from "./index"

function Item({ ...props }: ComponentProps<"div">) {
  return <div data-slot="list-view-item" className={styles.person} {...props} />
}

type Person = { id: string; name: string; role: string }

type ListViewProps = {
  items: Person[]
  selected: string[]
  onSelect: (ids: string[]) => void
  multiple?: boolean
  query?: string
  onQuery?: (query: string) => void
  label?: string
  compact?: boolean
}

export function ListView({
  items,
  selected,
  onSelect,
  multiple = false,
  query = "",
  onQuery,
  label = "참석자",
  compact = false,
}: ListViewProps) {
  const prefix = useId()
  const search = useRef<HTMLInputElement>(null)
  const firstCheckbox = useRef<HTMLButtonElement>(null)
  const term = query.trim().normalize("NFC").toLowerCase()
  const results = items.filter(({ name, role }) =>
    (name + " " + role).normalize("NFC").toLowerCase().includes(term)
  )
  const chosen = items.filter(({ id }) => selected.includes(id))
  const hidden = chosen.filter((person) => !results.includes(person)).length
  const rows = results.map(({ id, name, role }, index) => {
    const inputId = prefix + "-" + id
    const checked = selected.includes(id)
    return (
      <Item key={id} data-selected={checked}>
        <label htmlFor={inputId}>
          <span>{name}</span>
          <span className={styles.role}>{role}</span>
        </label>
        {multiple ? (
          <Checkbox
            ref={index === 0 ? firstCheckbox : undefined}
            id={inputId}
            checked={checked}
            onCheckedChange={(next) =>
              onSelect(
                next === true
                  ? [...selected, id]
                  : selected.filter((value) => value !== id)
              )
            }
          />
        ) : (
          <RadioGroupItem id={inputId} value={id} />
        )}
      </Item>
    )
  })
  return (
    <div data-slot="list-view" className={styles.list} data-compact={compact}>
      {onQuery && (
        <div className={styles.search}>
          <Search size={18} aria-hidden />
          <Input
            ref={search}
            type="text"
            placeholder="이름 또는 역할 검색"
            aria-label="이름 또는 역할 검색"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !event.nativeEvent.isComposing)
                onQuery("")
            }}
          />
          {query && (
            <Button
              type="button"
              aria-label="검색어 지우기"
              onClick={() => {
                onQuery("")
                search.current?.focus()
              }}
            >
              <X size={16} aria-hidden />
            </Button>
          )}
        </div>
      )}
      {onQuery && (
        <span className={styles.count} role="status">
          {results.length
            ? "검색 결과 " + results.length + "명"
            : "검색 결과가 없어요."}
        </span>
      )}
      {results.length > 0 &&
        (multiple ? (
          <div
            role="group"
            aria-label={label}
            className={styles.people}
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
              const boxes = Array.from(
                event.currentTarget.querySelectorAll<HTMLButtonElement>(
                  "[role=checkbox]"
                )
              )
              const index = boxes.findIndex((box) => box === event.target)
              if (index < 0) return
              event.preventDefault()
              boxes[index + (event.key === "ArrowDown" ? 1 : -1)]?.focus()
            }}
          >
            {rows}
          </div>
        ) : (
          <RadioGroup
            aria-label={label}
            orientation="vertical"
            value={selected[0] ?? ""}
            onValueChange={(id) => onSelect([id])}
            className={styles.people}
          >
            {rows}
          </RadioGroup>
        ))}
      {!compact && (
        <div className={styles.summary}>
          <span role="status">
            {multiple
              ? chosen.length + "명 선택"
              : chosen[0]
                ? chosen[0].name + " · " + chosen[0].role
                : "선택한 사람이 없어요."}
            {hidden > 0 && " · 검색 결과 밖 " + hidden + "명"}
          </span>
          {multiple && (
            <Button
              type="button"
              size="sm"
              variant="weak"
              color="dark"
              disabled={!chosen.length}
              onClick={() => {
                onSelect([])
                const next = firstCheckbox.current ?? search.current
                next?.focus()
              }}
            >
              선택 초기화
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
