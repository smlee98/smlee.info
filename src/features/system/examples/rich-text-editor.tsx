"use client"

import { useEffect, useRef, useState } from "react"
import { Bold, Italic } from "lucide-react"

import { RichTextEditor } from "@/components/ui/rich-text-editor"

export default function Example() {
  const host = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ x: number; y: number }>()
  const [value, setValue] = useState(
    "다음 회의는 목요일에 열어요.\n\n팀에 공유할 내용을 적어 보세요."
  )
  useEffect(() => {
    function place() {
      const selection = window.getSelection()
      const el = host.current
      if (
        !el ||
        !selection ||
        selection.isCollapsed ||
        !selection.rangeCount ||
        !el
          .querySelector("[contenteditable=true]")
          ?.contains(selection.anchorNode)
      ) {
        setPosition(undefined)
        return
      }
      const box = selection.getRangeAt(0).getBoundingClientRect()
      const panel = el.getBoundingClientRect()
      const x = Math.max(
        48,
        Math.min(panel.width - 48, box.left - panel.left + box.width / 2)
      )
      const above = box.top - panel.top - 48
      const y = above >= 0 ? above : box.bottom - panel.top + 4
      setPosition({ x, y })
    }
    document.addEventListener("selectionchange", place)
    return () => document.removeEventListener("selectionchange", place)
  }, [])
  return (
    <div
      ref={host}
      className="relative w-full max-w-96 [&_[contenteditable]]:text-[15px] [&_[contenteditable]]:leading-7"
    >
      <RichTextEditor value={value} onValueChange={setValue} />
      {position && (
        <div
          className="absolute z-10 flex -translate-x-1/2 rounded-xl bg-popover shadow-md ring-1 ring-border"
          style={{ left: position.x, top: position.y }}
        >
          {(
            [
              ["굵게", Bold],
              ["기울임", Italic],
            ] as const
          ).map(([label, Icon]) => (
            <button
              type="button"
              key={String(label)}
              aria-label={"선택 영역 " + label}
              className="grid size-11 place-items-center rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() =>
                host.current
                  ?.querySelector<HTMLButtonElement>(
                    '[aria-label="' + label + '"]'
                  )
                  ?.click()
              }
            >
              <Icon className="size-4" aria-hidden />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
