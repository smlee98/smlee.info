"use client"

import { useId, useRef, useState } from "react"
import { Upload, X } from "lucide-react"

import { Button } from "./button"
import { ConfirmDelete } from "./confirm-delete"
import styles from "./drop-zone.module.css"

type FileInfo = Pick<File, "name" | "size"> & { lastModified?: number }
type Entry = { file: FileInfo; error?: string; id: number }

function formatSize(bytes: number) {
  if (bytes < 1024) return bytes + "B"
  if (bytes < 1024 * 1024) return Math.ceil(bytes / 1024) + "KB"
  return (
    (bytes / 1024 / 1024).toLocaleString("ko-KR", {
      maximumFractionDigits: 2,
    }) + "MB"
  )
}

function sameFile(a: FileInfo, b: FileInfo) {
  return (
    a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
  )
}

function inspect(
  files: FileInfo[],
  selected: Entry[],
  accept: string[],
  maxBytes: number,
  limit: number,
  start: number
) {
  const next = [...selected]
  let added = 0
  let duplicates = 0
  for (const file of files) {
    if (next.some((entry) => sameFile(entry.file, file))) {
      duplicates++
      continue
    }
    const ext = file.name.split(".").pop()?.toLowerCase()
    const error =
      !ext || !file.name.includes(".") || !accept.includes(ext)
        ? "지원하지 않는 형식이에요."
        : file.size > maxBytes
          ? "용량이 너무 커요."
          : selected.length + added >= limit
            ? "최대 " + limit + "개까지 선택할 수 있어요."
            : undefined
    next.push({ file, error, id: start + next.length })
    if (!error) added++
  }
  return { next, added, duplicates }
}

export function DropZone({
  multiple = false,
  maxBytes = 5 * 1024 * 1024,
  maxFiles = 3,
  showCount = true,
  accept = ["pdf"],
  initialFiles = [],
}: {
  multiple?: boolean
  maxBytes?: number
  maxFiles?: number
  showCount?: boolean
  accept?: string[]
  initialFiles?: FileInfo[]
}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const target = useRef<HTMLButtonElement>(null)
  const rows = useRef<HTMLUListElement>(null)
  const depth = useRef(0)
  const counter = useRef(initialFiles.length)
  const limit = multiple ? maxFiles : 1
  const [dragging, setDragging] = useState(false)
  const [entries, setEntries] = useState(
    () => inspect(initialFiles, [], accept, maxBytes, limit, 0).next
  )
  const [notice, setNotice] = useState({ message: "", visible: false })
  const valid = entries.filter((entry) => !entry.error)
  const types = accept.map((type) => type.toUpperCase()).join("·")

  function add(files: File[]) {
    if (!files.length) return
    const { next, added, duplicates } = inspect(
      files,
      multiple ? valid : [],
      accept,
      maxBytes,
      limit,
      counter.current
    )
    counter.current += next.length
    setEntries(!multiple && !added ? [...valid, ...next] : next)
    const rejected = next.filter((entry) => entry.error).length
    setNotice({
      visible: duplicates > 0 || rejected > 0,
      message: [
        added && (showCount ? added + "개 추가" : "파일을 추가했어요."),
        duplicates &&
          (showCount ? duplicates + "개 중복" : "이미 추가한 파일이에요."),
        rejected &&
          (showCount ? rejected + "개 제외" : "파일을 추가할 수 없어요."),
      ]
        .filter(Boolean)
        .join(" · "),
    })
  }

  function remove(index: number) {
    setEntries(entries.filter((_, i) => i !== index))
    setNotice({
      message: entries[index].file.name + " 파일을 목록에서 지웠어요.",
      visible: false,
    })
    const buttons = rows.current?.querySelectorAll("button")
    const neighbor = buttons?.[index + 1] ?? buttons?.[index - 1]
    ;(neighbor ?? target.current)?.focus()
  }

  function clear() {
    setEntries([])
    setNotice({ message: "파일을 모두 지웠어요.", visible: false })
    target.current?.focus()
  }

  return (
    <div className={styles.drop} data-slot="drop-zone" data-dragging={dragging}>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept.map((type) => "." + type).join(",")}
        multiple={multiple}
        onChange={(event) => {
          add(Array.from(event.target.files ?? []))
          event.target.value = ""
        }}
      />
      <div
        className={styles.target}
        onDragEnter={(event) => {
          event.preventDefault()
          depth.current++
          setDragging(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          event.dataTransfer.dropEffect = "copy"
        }}
        onDragLeave={() => {
          depth.current = Math.max(0, depth.current - 1)
          if (!depth.current) setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          depth.current = 0
          setDragging(false)
          add(Array.from(event.dataTransfer.files))
        }}
      >
        <strong>
          {dragging ? "여기에 파일을 놓으세요" : "파일을 여기에 끌어 놓으세요."}
        </strong>
        <span id={id}>
          {types} · {formatSize(maxBytes)} 이하 · 최대 {limit}개
        </span>
        <Button
          ref={target}
          type="button"
          variant="weak"
          size="sm"
          aria-describedby={id}
          onClick={() => input.current?.click()}
        >
          <Upload size={16} aria-hidden />
          {valid.length && !multiple ? "파일 교체" : "파일 선택"}
        </Button>
      </div>
      {(showCount || entries.length > 0) && (
        <div className={styles.summary}>
          {showCount && (
            <strong>
              선택한 파일 {valid.length}/{limit}개
            </strong>
          )}
          {entries.length > 0 && (
            <ConfirmDelete
              title="목록을 모두 비울까요?"
              description={`목록에서 파일 ${entries.length}개를 삭제해요. 기기에 있는 원본 파일은 그대로 남아요.`}
              actionLabel="전체 삭제"
              onConfirm={clear}
            >
              <Button type="button" variant="weak" color="dark" size="sm">
                전체 삭제
              </Button>
            </ConfirmDelete>
          )}
        </div>
      )}
      <span
        role="status"
        className={notice.visible ? styles.notice : "sr-only"}
      >
        {notice.message}
      </span>
      {entries.length > 0 && (
        <ul ref={rows} className={styles.files}>
          {entries.map(({ id, file, error }, index) => (
            <li key={id}>
              <div>
                <div className={styles.details}>
                  <strong>{file.name}</strong>
                  <span className={styles.size}>{formatSize(file.size)}</span>
                </div>
                {error && <span className={styles.error}>{error}</span>}
              </div>
              <ConfirmDelete
                title="파일을 목록에서 삭제할까요?"
                description={`‘${file.name}’을 목록에서 삭제해요. 기기에 있는 원본 파일은 그대로 남아요.`}
                onConfirm={() => remove(index)}
              >
                <Button
                  type="button"
                  variant="tool"
                  aria-label={file.name + " 제거"}
                >
                  <X size={18} aria-hidden />
                </Button>
              </ConfirmDelete>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
