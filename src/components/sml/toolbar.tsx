"use client"

import { useLayoutEffect, useRef, useState } from "react"
import {
  AlignCenter,
  AlignLeft,
  Archive,
  Bold,
  Italic,
  RemoveFormatting,
  Underline,
} from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Checkbox } from "@/components/ui/checkbox"
import { ActionBar } from "@/components/ui/display"
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/ui/toolbar"
import { Button } from "@/components/sml/button"

const documents = [
  { name: "기획 메모", date: "오늘" },
  { name: "주간 회의록", date: "어제" },
]

export function EditingTools({
  initial = "text",
}: { initial?: "text" | "rows" } = {}) {
  const [align, setAlign] = useState("center")
  const [value, setValue] = useState(["b"])
  const toastOptions = useToastOptions()
  const [batches, setBatches] = useState<string[][]>([])

  const [selection, setSelection] = useState<string[]>(
    initial === "rows" ? [documents[0].name] : []
  )
  const batch = batches.at(-1)
  const archived = batches.flat()
  const heading = useRef<HTMLParagraphElement>(null)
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
    <div className="grid w-full max-w-80 gap-4">
      <p
        ref={heading}
        tabIndex={-1}
        className="w-full underline-offset-4"
        style={{
          textAlign: align === "left" ? "left" : "center",
          fontWeight: value.includes("b") ? 700 : 400,
          fontStyle: value.includes("i") ? "italic" : "normal",
          textDecoration: value.includes("u") ? "underline" : "none",
        }}
      >
        회의에서 정한 일을 기록해요
      </p>
      <div className="grid min-h-12 content-center">
        {selection.length === 0 ? (
          <Toolbar
            aria-label="글자 모양"
            className="flex-wrap [&_button]:min-h-11 [&_button]:min-w-10"
          >
            <ToolbarToggleGroup
              aria-label="서식"
              className="flex gap-0.5"
              type="multiple"
              value={value}
              onValueChange={setValue}
            >
              <ToolbarToggleItem value="b" aria-label="굵게">
                <Bold />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="i" aria-label="기울임">
                <Italic />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="u" aria-label="밑줄">
                <Underline />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarSeparator />
            <ToolbarToggleGroup
              aria-label="문단 정렬"
              className="flex gap-0.5"
              type="single"
              value={align}
              onValueChange={(value) => value && setAlign(value)}
            >
              <ToolbarToggleItem value="left" aria-label="왼쪽 정렬">
                <AlignLeft />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="center" aria-label="가운데 정렬">
                <AlignCenter />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarButton
              aria-label="서식 지우기"
              onClick={() => {
                setAlign("center")
                setValue([])
              }}
            >
              <RemoveFormatting />
            </ToolbarButton>
          </Toolbar>
        ) : (
          <ActionBar count={selection.length} onClear={clear}>
            <Button
              onClick={() => {
                setBatches((current) => [...current, selection])
                toast.success(
                  selection.length + "개 보관했어요.",
                  toastOptions("archive")
                )
                clear()
              }}
            >
              <Archive />
              보관
            </Button>
          </ActionBar>
        )}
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
      {batch && (
        <Button
          variant="ghost"
          onClick={() => {
            restoreFocus.current = "list"
            setBatches((current) => current.slice(0, -1))
          }}
        >
          최근 보관 되돌리기
        </Button>
      )}
    </div>
  )
}
