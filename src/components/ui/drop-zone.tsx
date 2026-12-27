"use client"

import { useId, useRef, useState, type Ref } from "react"
import { UploadCloud } from "lucide-react"

import { cn } from "@/lib/utils"

export type RejectedFile = { file: File; reason: string }

export function DropZone({
  onFiles,
  onRejected,
  inputRef,
  accept = [],
  maxSize = 10_000_000,
  multiple = false,
  disabled = false,
  description,
}: {
  onFiles: (files: File[]) => void
  onRejected?: (files: RejectedFile[]) => void
  inputRef?: Ref<HTMLInputElement>
  accept?: readonly string[]
  maxSize?: number
  multiple?: boolean
  disabled?: boolean
  description?: string
}) {
  const name = useId()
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
      [
        ...valid.map((f) => f.name),
        ...rejected.map(({ file, reason }) => file.name + ": " + reason),
      ].join(", ")
    )
  }
  return (
    <div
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
      className={cn(
        "relative grid w-full max-w-64 place-items-center gap-2 rounded-2xl border border-dashed bg-[var(--ui-field,var(--card))] p-4 text-sm transition-colors focus-within:outline-2 focus-within:outline-ring",
        active &&
          !disabled &&
          "border-[var(--ui-action,var(--primary))] bg-accent",
        disabled && "opacity-50"
      )}
    >
      <input
        id={name}
        ref={inputRef}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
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
      <UploadCloud className="size-5 text-muted-foreground" aria-hidden />
      <label htmlFor={name}>파일을 끌어오거나 선택하세요</label>
      <p
        id={name + "-hint"}
        className="max-w-full text-center text-xs/5 text-balance wrap-anywhere break-keep text-muted-foreground"
      >
        {hint}
      </p>
      <p
        role="status"
        className={cn(
          "max-w-full text-center text-xs/5 wrap-anywhere",
          (!status || onRejected) && "sr-only"
        )}
      >
        {status}
      </p>
    </div>
  )
}
