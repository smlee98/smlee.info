"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { Archive } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ActionBar } from "@/components/ui/display"

const documents = [
  { name: "기획 메모", date: "오늘" },
  { name: "주간 회의록", date: "어제" },
]

export default function Example() {
  const toastOptions = useToastOptions()
  const [batches, setBatches] = useState<string[][]>([])
  // Start the example at the point where a document has been selected.
  const [selection, setSelection] = useState<string[]>([documents[0].name])
  const batch = batches.at(-1)
  const archived = batches.flat()
  const heading = useRef<HTMLHeadingElement>(null)
  const restoreFocus = useRef<"list" | "heading" | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const items = documents.filter(({ name }) => !archived.includes(name))

  useLayoutEffect(() => {
    if (!restoreFocus.current) return
    const target =
      restoreFocus.current === "list"
        ? list.current?.querySelector<HTMLElement>('[role="checkbox"]')
        : null
    restoreFocus.current = null
    ;(target ?? heading.current)?.focus({ preventScroll: true })
  }, [batches, selection])

  function clear() {
    restoreFocus.current = "list"
    setSelection([])
  }

  return (
    <div className="grid w-full max-w-68 gap-2.5">
      <div className="grid overflow-hidden rounded-2xl border border-border/70 bg-popover shadow-(--ui-shadow-card)">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <h3
            ref={heading}
            tabIndex={-1}
            className="rounded-sm text-sm font-semibold"
          >
            최근 문서
          </h3>
          <span className="text-xs text-muted-foreground" role="status">
            {items.length}개
          </span>
        </div>
        <div
          ref={list}
          role="group"
          aria-label="문서 목록"
          className="min-h-21 border-t border-border/70"
        >
          {items.map(({ name, date }) => (
            <label
              key={name}
              className="flex min-h-10.5 cursor-pointer items-center gap-2.5 border-b border-border/70 px-3 text-sm transition-colors last:border-b-0 hover:bg-muted/50 has-[[data-state=checked]]:bg-[color-mix(in_srgb,var(--ui-action,var(--primary))_8%,transparent)] motion-reduce:transition-none"
            >
              <Checkbox
                aria-label={name}
                checked={selection.includes(name)}
                onCheckedChange={(checked) =>
                  setSelection((current) =>
                    checked === true
                      ? [...current, name]
                      : current.filter((item) => item !== name)
                  )
                }
              />
              {name}
              <span className="ms-auto text-xs text-muted-foreground">
                {date}
              </span>
            </label>
          ))}
          {items.length === 0 && (
            <p className="grid min-h-21 place-items-center text-sm text-muted-foreground">
              보관할 문서가 없어요
            </p>
          )}
        </div>
      </div>
      <div className="grid min-h-13 content-center">
        {selection.length > 0 ? (
          <ActionBar count={selection.length} onClear={clear}>
            <Button
              size="sm"
              className="ms-auto"
              onClick={() => {
                setBatches((current) => [...current, selection])
                toast.success(
                  selection.length + "개 보관했어요.",
                  toastOptions("archive")
                )
                clear()
              }}
            >
              <Archive aria-hidden />
              보관
            </Button>
          </ActionBar>
        ) : batch ? (
          <div className="flex items-center justify-between gap-1 rounded-xl border border-border/70 bg-popover px-2 py-1.5">
            <span className="ps-1 text-xs text-muted-foreground">
              최근 보관 · {batch.length}개
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="ms-auto"
              onClick={() => {
                restoreFocus.current = "heading"
                setBatches((current) => current.slice(0, -1))
                toast.success(
                  batch.length + "개 복원했어요.",
                  toastOptions("restore")
                )
              }}
            >
              되돌리기
            </Button>
          </div>
        ) : (
          <p className="px-1 text-xs text-muted-foreground">
            문서를 선택해 한 번에 보관하세요.
          </p>
        )}
      </div>
    </div>
  )
}
