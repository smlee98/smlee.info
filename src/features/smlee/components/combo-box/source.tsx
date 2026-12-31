// Adapted from src/components/ui/autocomplete.tsx
"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { Check, X } from "lucide-react"

import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import { filterItems, revealOption } from "./filter"
import { Input } from "./input"
import { Label } from "./label"
import type { ComboBoxProps } from "./props"

import "./style.css"

export function ComboBox({
  query,
  onQueryChange,
  options,
  values,
  onChange,
  allowCreate,
  multiple,
  label,
  pending,
}: ComboBoxProps) {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState(0),
    id = useId()
  const list = useRef<HTMLDivElement>(null)
  const composing = useRef(false)
  useEffect(() => {
    const node = list.current
    const option = node?.querySelector<HTMLElement>('[data-active="true"]')
    if (node && option && open) revealOption(node, option)
  }, [open, active, query])
  const results = filterItems(options, query),
    create = allowCreate && query.trim() && !options.includes(query.trim())
  const choices = create ? [...results, query.trim()] : results
  const close = () => {
    setOpen(false)
    setActive(0)
  }
  function select(value: string) {
    onChange(multiple ? [...new Set([...values, value])] : [value])
    onQueryChange(multiple ? "" : value)
    close()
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
    if (event.key === "Enter" && open) {
      event.preventDefault()
      if (!pending && choices[active]) select(choices[active])
      return
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    setOpen(true)
    const index = open ? active : -1
    if (pending || !choices.length) return
    const next =
      choices[
        event.key === "ArrowDown"
          ? (index + 1) % choices.length
          : (index < 1 ? choices.length : index) - 1
      ]
    setActive(choices.indexOf(next))
  }
  return (
    <div
      className="smlee-combo-box"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
    >
      <Label htmlFor={id}>{label}</Label>
      <div className="smlee-combo-box-field">
        <Input
          id={id}
          role="combobox"
          aria-controls={id + "-options"}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-activedescendant={
            open && choices[active] ? id + "-" + active : undefined
          }
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onQueryChange(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={() => {
            composing.current = false
          }}
          onKeyDown={key}
        />
        <div
          ref={list}
          id={id + "-options"}
          role="listbox"
          aria-label={label + " 후보"}
          aria-multiselectable={multiple}
          hidden={!open}
        >
          {pending ? (
            <p>찾고 있어요.</p>
          ) : choices.length ? (
            choices.map((item, n) => (
              <ControlButton
                variant="plain"
                key={item}
                id={id + "-" + n}
                role="option"
                type="button"
                tabIndex={-1}
                aria-selected={values.includes(item)}
                data-active={n === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(item)}
              >
                {create && n === results.length ? item + " 추가" : item}
                {values.includes(item) && <Check size={18} />}
              </ControlButton>
            ))
          ) : (
            <p>일치하는 이름이 없어요.</p>
          )}
        </div>
      </div>
      {multiple && (
        <div className="smlee-combo-box-tags">
          {values.map((v) => (
            <ControlButton
              variant="plain"
              type="button"
              key={v}
              onClick={() => onChange(values.filter((x) => x !== v))}
              aria-label={v + " 삭제"}
            >
              {v}
              <X size={16} />
            </ControlButton>
          ))}
        </div>
      )}
    </div>
  )
}
