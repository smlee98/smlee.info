// Adapted from src/components/ui/drop-zone.tsx
"use client"

import { useId, useRef, useState } from "react"
import { UploadCloud, X } from "lucide-react"

import { ActionButton as Button } from "@/features/smlee/components/button"
import { TextInput as Input } from "@/features/smlee/components/input"

import type { DropZoneProps } from "./props"

import "./style.css"

export type RejectedFile = { file: File; reason: string }

export function FileDrop({
  onFiles,
  onRejected,
  accept = [],
  maxSize = 10_000_000,
  multiple = false,
  disabled = false,
  description,
}: {
  onFiles: (files: File[]) => void
  onRejected?: (files: RejectedFile[]) => void
  accept?: readonly string[]
  maxSize?: number
  multiple?: boolean
  disabled?: boolean
  description?: string
}) {
  const name = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const depth = useRef(0)
  const [active, setActive] = useState(false)
  const [status, setStatus] = useState("")
  const rules = accept.map((rule) => rule.trim().toLowerCase()).filter(Boolean)
  const hint =
    description ??
    (rules.length ? "허용 형식: " + rules.join(", ") : "파일을 선택해 주세요.")
  function choose(list: FileList | null) {
    if (!list?.length || disabled) return
    const files = Array.from(list)
    if (!multiple && files.length > 1) {
      setStatus("파일은 한 개만 올릴 수 있어요.")
      return
    }
    const valid: File[] = []
    const rejected: RejectedFile[] = []
    for (const file of files) {
      if (file.size > maxSize) {
        rejected.push({ file, reason: "파일 크기 제한을 초과했어요." })
      } else if (
        rules.length &&
        !rules.some((type) =>
          type.startsWith(".")
            ? file.name.toLowerCase().endsWith(type)
            : type.endsWith("/*")
              ? file.type.toLowerCase().startsWith(type.slice(0, -1))
              : file.type.toLowerCase() === type
        )
      ) {
        rejected.push({ file, reason: "지원하지 않는 파일 형식이에요." })
      } else valid.push(file)
    }
    if (valid.length) onFiles(valid)
    onRejected?.(rejected)
    setStatus(
      onRejected
        ? ""
        : rejected
            .map(({ file, reason }) => file.name + " " + reason)
            .join(", ")
    )
  }
  return (
    <>
      <Button
        type="button"
        variant="plain"
        aria-describedby={name + "-hint"}
        disabled={disabled}
        data-drag={active}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(e) => {
          e.preventDefault()
          if (!disabled && e.dataTransfer.types.includes("Files")) {
            depth.current++
            setActive(true)
          }
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault()
            e.dataTransfer.dropEffect = disabled ? "none" : "copy"
          }
        }}
        onDragLeave={() => {
          depth.current = Math.max(0, depth.current - 1)
          if (!depth.current) setActive(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          depth.current = 0
          setActive(false)
          choose(e.dataTransfer.files)
        }}
      >
        <UploadCloud size={26} aria-hidden />
        {active ? "여기에 놓아 주세요" : "파일을 끌어오거나 선택해 주세요"}
        <small id={name + "-hint"}>{hint}</small>
      </Button>
      <Input
        variant="plain"
        hidden
        id={name}
        ref={inputRef}
        type="file"
        accept={rules.join(",")}
        multiple={multiple}
        disabled={disabled}
        aria-describedby={name + "-hint"}
        onChange={(e) => {
          choose(e.target.files)
          e.target.value = ""
        }}
      />
      {status && (
        <p role="status" className="smlee-error">
          {status}
        </p>
      )}
    </>
  )
}

export function DropZone({
  files,
  accept,
  maxBytes,
  onAdd,
  onRemove,
  multiple,
}: DropZoneProps) {
  const [errors, setErrors] = useState<string[]>([])
  return (
    <div className="smlee-drop-zone">
      <FileDrop
        multiple={multiple}
        accept={accept}
        maxSize={maxBytes}
        description={[
          accept.join(", "),
          "최대 " + Math.round((maxBytes / 1024 / 1024) * 10) / 10 + "MB",
        ]
          .filter(Boolean)
          .join(" · ")}
        onRejected={(items) =>
          setErrors(items.map(({ file, reason }) => file.name + " " + reason))
        }
        onFiles={(incoming) => {
          const seen = [...files]
          const additions = incoming.filter((file) => {
            if (
              seen.some(
                (f) =>
                  f.name === file.name &&
                  f.size === file.size &&
                  f.lastModified === file.lastModified
              )
            )
              return false
            seen.push(file)
            return true
          })
          if (additions.length) onAdd(additions)
        }}
      />
      {files.map((f) => (
        <div key={f.name + f.lastModified + f.size}>
          <span>{f.name}</span>
          <small>{Math.ceil(f.size / 1024)}KB</small>
          <Button
            variant="plain"
            type="button"
            aria-label={f.name + " 제거"}
            onClick={() => onRemove(f)}
          >
            <X size={18} />
          </Button>
        </div>
      ))}
      <output>{files.length}개 추가</output>
      {errors.length > 0 && (
        <div role="alert">
          {errors.map((error, i) => (
            <p key={i}>{error}</p>
          ))}
        </div>
      )}
    </div>
  )
}
