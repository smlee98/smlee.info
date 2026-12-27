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
      <DropZone
        key={revision}
        inputRef={input}
        multiple
        accept={["image/*", ".pdf"]}
        description="이미지 또는 PDF · 파일당 최대 10MB. 파일은 이 기기에서만 사용해요."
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
              className="flex min-w-0 items-center gap-1 rounded-xl border border-border/70 bg-card px-2 py-1.5 text-xs"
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
                  size="icon-sm"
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
                size="icon-sm"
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
