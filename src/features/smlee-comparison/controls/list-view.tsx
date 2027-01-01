"use client"

import { useId, useRef, type ComponentProps } from "react"
import { Search, X } from "lucide-react"

import styles from "./collections.module.css"
import { SearchEmpty } from "./empty-state"
import { Button, Checkbox, Input, RadioGroup, RadioGroupItem } from "./index"

function Item({ ...props }: ComponentProps<"div">) {
  return <div data-slot="list-view-item" className={styles.item} {...props} />
}

type ListItem = { id: string; name: string; description: string }

type ListViewProps = {
  items: ListItem[]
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
  label = "항목 선택",
  compact = false,
}: ListViewProps) {
  const prefix = useId()
  const search = useRef<HTMLInputElement>(null)
  const firstCheckbox = useRef<HTMLButtonElement>(null)
  const term = query.trim().normalize("NFC").toLowerCase()
  const results = items.filter(({ name, description }) =>
    (name + " " + description).normalize("NFC").toLowerCase().includes(term)
  )
  const chosen = items.filter(({ id }) => selected.includes(id))
  const hidden = chosen.filter((item) => !results.includes(item)).length
  const rows = results.map(({ id, name, description }, index) => {
    const inputId = prefix + "-" + id
    const checked = selected.includes(id)
    return (
      <Item key={id} data-selected={checked}>
        <label htmlFor={inputId}>
          <span>{name}</span>
          <span className={styles.description}>{description}</span>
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
            placeholder="항목 검색"
            aria-label="항목 검색"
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
      {onQuery && results.length > 0 && (
        <span className={styles.count} role="status">
          검색 결과 {results.length}개
        </span>
      )}
      {onQuery && results.length === 0 && (
        <SearchEmpty description="다른 검색어를 입력해 보세요." />
      )}
      {results.length > 0 &&
        (multiple ? (
          <div
            role="group"
            aria-label={label}
            className={styles.items}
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
            className={styles.items}
          >
            {rows}
          </RadioGroup>
        ))}
      {!compact && (multiple || hidden > 0) && (
        <div className={styles.summary}>
          <span role={results.length ? "status" : undefined}>
            {hidden === 0
              ? chosen.length + "개 선택"
              : hidden === chosen.length
                ? `선택한 ${hidden}개가 검색 결과에 없어요.`
                : `선택한 ${chosen.length}개 중 ${hidden}개가 숨겨졌어요.`}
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
