"use client"

import * as React from "react"
import { CircleX, Search } from "lucide-react"

import styles from "./search-field.module.css"

type SearchFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  onSearch: (query: string) => void
  count: number
  submitOnly?: boolean
  placeholder?: string
}

function SearchField({
  label,
  value,
  onChange,
  onSearch,
  count,
  submitOnly,
  placeholder,
}: SearchFieldProps) {
  const input = React.useRef<HTMLInputElement>(null)
  const composing = React.useRef(false)
  const clear = () => {
    onChange("")
    onSearch("")
    input.current?.focus()
  }

  return (
    <div data-slot="search-field" className={styles.search}>
      <div data-slot="input-group" role="group" className={styles.group}>
        <Search size={20} aria-hidden />
        <input
          data-slot="input-group-control"
          ref={input}
          type="search"
          aria-label={label}
          value={value}
          placeholder={placeholder ?? label}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={(event) => {
            composing.current = false
            if (!submitOnly) onSearch(event.currentTarget.value)
          }}
          onChange={(event) => {
            const next = event.currentTarget.value
            onChange(next)
            if (!composing.current && !submitOnly) onSearch(next)
          }}
          onKeyDown={(event) => {
            if (composing.current || event.nativeEvent.isComposing) return
            if (event.key === "Enter") {
              event.preventDefault()
              onSearch(value)
            }
            if (event.key === "Escape" && (value || submitOnly)) {
              event.preventDefault()
              clear()
            }
          }}
        />
        {value && (
          <button aria-label="검색어 지우기" type="button" onClick={clear}>
            <CircleX size={20} aria-hidden />
          </button>
        )}
      </div>
      {count > 0 && (
        <span role="status" className="sr-only">
          검색 결과 {count}개
        </span>
      )}
    </div>
  )
}

export { SearchField }
