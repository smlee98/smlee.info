"use client"

import { useId, useRef, useState } from "react"
import { UploadCloud } from "lucide-react"

import { cn } from "@/lib/utils"

export function DropZone({
  onFiles,
  accept = [],
  maxSize = 10_000_000,
  multiple = false,
  disabled = false,
  description = "이 데모에서는 파일을 전송하지 않아요.",
}: {
  onFiles: (files: File[]) => void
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
  function choose(list: FileList | null) {
    if (!list?.length || disabled) return
    const files = Array.from(list)
    if (!multiple && files.length > 1) {
      setStatus("파일은 한 개만 올릴 수 있어요.")
      return
    }
    for (const file of files) {
      if (file.size > maxSize) {
        setStatus(file.name + ": 파일 크기 제한을 초과했어요.")
        return
      }
      if (
        rules.length &&
        !rules.some((type) =>
          type.startsWith(".")
            ? file.name.toLowerCase().endsWith(type)
            : type.endsWith("/*")
              ? file.type.toLowerCase().startsWith(type.slice(0, -1))
              : file.type.toLowerCase() === type
        )
      ) {
        setStatus(file.name + ": 지원하지 않는 파일 형식이에요.")
        return
      }
    }
    onFiles(files)
    setStatus(files.map((f) => f.name).join(", "))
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
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        type="file"
        accept={rules.join(",")}
        multiple={multiple}
        disabled={disabled}
        aria-describedby={name + "-status"}
        onChange={(e) => {
          choose(e.target.files)
          e.target.value = ""
        }}
      />
      <UploadCloud className="size-5 text-muted-foreground" aria-hidden />
      <label htmlFor={name}>파일을 끌어오거나 선택하세요</label>
      <p
        role="status"
        id={name + "-status"}
        className="max-w-full text-center text-xs break-all text-muted-foreground"
      >
        {status || description}
      </p>
    </div>
  )
}
