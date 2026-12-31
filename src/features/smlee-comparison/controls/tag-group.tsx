"use client"

import * as React from "react"
import { Plus, X } from "lucide-react"
import { Slot } from "radix-ui"

import { Button } from "./button"
import { ConfirmDelete } from "./confirm-delete"
import { Input } from "./input"
import styles from "./options.module.css"

function Tag(props: React.ComponentProps<typeof Slot.Root>) {
  return <Slot.Root data-slot="tag" className={styles.tag} {...props} />
}

function TagGroup({
  label,
  tags,
  onChange,
  max = 5,
  readOnly = false,
}: {
  label: string
  tags: string[]
  onChange: (tags: string[]) => void
  max?: number
  readOnly?: boolean
}) {
  const [editing, setEditing] = React.useState<number | null>(null)
  const [text, setText] = React.useState("")
  const [message, setMessage] = React.useState("")
  const group = React.useRef<HTMLDivElement>(null)
  const field = React.useRef<HTMLInputElement>(null)
  const destination = React.useRef<number | null>(null)
  const composing = React.useRef(false)
  const id = React.useId()
  const tap = React.useRef<{ index: number; time: number } | null>(null)
  React.useLayoutEffect(() => {
    if (editing !== null) {
      field.current?.focus()
      field.current?.select()
    } else if (destination.current !== null) {
      focus(destination.current)
      destination.current = null
    }
  }, [editing, tags])
  const value = text.trim().normalize("NFC")
  const limit = "태그는 " + max + "개까지 추가할 수 있어요."
  function focus(index: number) {
    group.current
      ?.querySelectorAll<HTMLButtonElement>("[data-name]")
      [index]?.focus()
  }
  function start(index: number) {
    setText(tags[index] ?? "")
    setMessage(index === tags.length && tags.length >= max ? limit : "")
    composing.current = false
    tap.current = null
    setEditing(index)
  }
  function remove(index: number) {
    destination.current = Math.max(0, Math.min(index, tags.length - 2))
    onChange(tags.filter((_, i) => i !== index))
    setEditing(null)
    setMessage("")
    tap.current = null
  }
  function finish(index: number, confirm: boolean, restoreFocus: boolean) {
    const adding = index === tags.length
    const error = !value
      ? ""
      : tags.some(
            (tag, i) =>
              i !== index &&
              tag.normalize("NFC").toLowerCase() === value.toLowerCase()
          )
        ? "이미 추가한 태그예요."
        : adding && tags.length >= max
          ? limit
          : ""
    if (confirm && error && restoreFocus) {
      setMessage(error)
      return
    }
    const save = confirm && value && !error
    if (restoreFocus) destination.current = save && adding ? index + 1 : index
    if (save)
      onChange(
        adding
          ? [...tags, value]
          : tags.map((tag, i) => (i === index ? value : tag))
      )
    setMessage(confirm ? error : "")
    setEditing(null)
  }
  function handleKey(event: React.KeyboardEvent, index: number) {
    if (
      event.nativeEvent.isComposing ||
      event.nativeEvent.keyCode === 229 ||
      composing.current
    )
      return
    if (event.key === "Escape" || event.key === "Enter") {
      event.preventDefault()
      finish(index, event.key === "Enter", true)
    }
  }
  function activate(event: React.MouseEvent, index: number) {
    if (event.detail === 0 || event.detail === 2) start(index)
  }
  function touch(event: React.PointerEvent, index: number) {
    if (event.pointerType !== "touch") return
    if (
      tap.current?.index === index &&
      event.timeStamp - tap.current.time < 450
    ) {
      start(index)
    } else tap.current = { index, time: event.timeStamp }
  }
  return (
    <div className={styles.tags} ref={group} role="group" aria-label={label}>
      {readOnly
        ? tags.map((tag) => (
            <span key={tag} className={styles.staticTag}>
              {tag}
            </span>
          ))
        : [...tags, null].map((tag, index) => {
            if (editing === index)
              return (
                <span
                  className={styles.editor}
                  key={tag === null ? "new" : "tag-" + tag}
                  data-text={text || "태그"}
                >
                  <Input
                    ref={field}
                    size={1}
                    aria-label={tag === null ? "새 태그" : "태그 이름"}
                    placeholder="태그"
                    maxLength={24}
                    value={text}
                    aria-describedby={message ? id : undefined}
                    onCompositionStart={() => {
                      composing.current = true
                    }}
                    onCompositionEnd={() => {
                      composing.current = false
                    }}
                    onChange={(event) => {
                      setText(event.target.value)
                      setMessage("")
                    }}
                    onKeyDown={(event) => handleKey(event, index)}
                    onBlur={() => finish(index, true, false)}
                  />
                </span>
              )
            if (tag === null)
              return (
                <Button
                  data-name
                  key="add"
                  type="button"
                  size="sm"
                  variant="weak"
                  aria-label="태그 추가"
                  onClick={() => start(index)}
                >
                  <Plus size={18} aria-hidden />
                </Button>
              )
            return (
              <Tag key={"tag-" + tag}>
                <span className={styles.chip}>
                  <button
                    type="button"
                    data-name
                    aria-label={tag + " 수정"}
                    onClick={(event) => activate(event, index)}
                    onPointerUp={(event) => touch(event, index)}
                    onKeyDown={(event) => {
                      if (event.key === "F2") {
                        event.preventDefault()
                        start(index)
                      }
                      if (
                        event.key === "ArrowLeft" ||
                        event.key === "ArrowRight"
                      ) {
                        event.preventDefault()
                        focus(index + (event.key === "ArrowRight" ? 1 : -1))
                      }
                    }}
                  >
                    {tag}
                  </button>
                  <ConfirmDelete
                    title={`‘${tag}’ 태그를 삭제할까요?`}
                    description="이 태그가 목록에서 사라져요."
                    onConfirm={() => remove(index)}
                  >
                    <button
                      type="button"
                      aria-label={tag + " 삭제"}
                      onPointerDown={(event) => {
                        if (editing !== null) event.preventDefault()
                      }}
                    >
                      <X size={15} aria-hidden />
                    </button>
                  </ConfirmDelete>
                </span>
              </Tag>
            )
          })}
      {message && (
        <span role="alert" id={id}>
          {message}
        </span>
      )}
    </div>
  )
}

export { TagGroup }
