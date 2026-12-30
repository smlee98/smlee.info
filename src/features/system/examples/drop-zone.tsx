"use client"

import { useEffect, useRef, useState } from "react"
import { Check, RotateCcw, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropZone, type RejectedFile } from "@/components/ui/drop-zone"

type Item = { id: number; file: File; reason?: string }

export default function Example() {
  const input = useRef<HTMLInputElement>(null)
  const retry = useRef<number | null>(null)
  const id = useRef(0)
  const [items, setItems] = useState<Item[]>([])
  const [revision, reset] = useState(0)

  useEffect(() => {
    const picker = input.current
    const cancel = () => {
      retry.current = null
    }
    picker?.addEventListener("cancel", cancel)
    return () => picker?.removeEventListener("cancel", cancel)
  }, [revision])

  function add(files: (RejectedFile | { file: File })[]) {
    const replacing = retry.current
    retry.current = null
    const entries = files.map((file) => ({ ...file, id: ++id.current }))
    setItems((previous) => [
      ...previous.filter((item) => item.id !== replacing),
      ...entries,
    ])
    if (replacing !== null) input.current?.focus()
  }
  return (
    <div className="grid w-full max-w-64 min-w-0 gap-2">
      {items.length > 0 && (
        <div className="flex items-center justify-between text-[15px] font-medium">
          <span>첨부 파일</span>
          <span className="tabular-nums">
            {items.filter((item) => !item.reason).length}개
          </span>
        </div>
      )}
      <DropZone
        key={revision}
        inputRef={input}
        multiple
        accept={["image/*", ".pdf"]}
        description="이미지 또는 PDF를 10MB까지 올릴 수 있어요."
        onFiles={(files) => add(files.map((file) => ({ file })))}
        onRejected={(files) => {
          if (files.length) add(files)
        }}
      />
      {items.length > 0 && (
        <ul
          aria-label="선택한 파일"
          className="grid max-h-48 min-w-0 gap-1.5 overflow-y-auto overscroll-contain"
        >
          {items.map(({ id, file, reason }) => (
            <li
              key={id}
              className="flex min-w-0 items-center gap-1 border-b border-border/70 py-1.5 text-[13px]"
            >
              {!reason && (
                <Check
                  aria-hidden
                  className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium" title={file.name}>
                  {file.name}
                </p>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {file.size < 1024
                    ? file.size + "B"
                    : file.size < 1048576
                      ? (file.size / 1024).toFixed(1) + "KB"
                      : (file.size / 1048576).toFixed(1) + "MB"}
                </span>
                {reason ? (
                  <p className="mt-1 leading-4 break-keep text-destructive">
                    {reason}
                  </p>
                ) : (
                  <span className="sr-only">추가됨</span>
                )}
              </div>
              {reason && (
                <Button
                  size="icon"
                  variant="ghost"
                  type="button"
                  aria-label={file.name + " 다시 선택"}
                  onClick={() => {
                    retry.current = id
                    input.current?.click()
                  }}
                >
                  <RotateCcw />
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                type="button"
                aria-label={file.name + " 제거"}
                onClick={() => {
                  setItems((before) => before.filter((item) => item.id !== id))
                  reset((n) => n + 1)
                  requestAnimationFrame(() =>
                    input.current?.focus({ preventScroll: true })
                  )
                }}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
