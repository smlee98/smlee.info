"use client"

import { useState } from "react"
import { Ellipsis, FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

function showMenu(node: HTMLElement) {
  const rect = node.getBoundingClientRect()
  node.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: rect.right - 24,
      clientY: rect.bottom - 8,
    })
  )
}
export default function Example() {
  const [label, setLabel] = useState("회의 기록")
  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        onKeyDown={(event) => {
          if (
            event.key === "ContextMenu" ||
            (event.shiftKey && event.key === "F10")
          ) {
            event.preventDefault()
            showMenu(event.currentTarget)
          }
        }}
        className="flex w-full max-w-60 items-center gap-2 rounded-2xl bg-muted/65 p-2 ps-3 text-sm outline-ring focus-visible:outline-2"
      >
        <FileText className="size-4 text-muted-foreground" />
        {label}
        <Button
          size="icon-sm"
          className="ms-auto"
          variant="ghost"
          aria-label="더보기"
          onClick={(e) => showMenu(e.currentTarget)}
        >
          <Ellipsis />
        </Button>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onSelect={() => setLabel("새 폴더를 만들었어요")}>
          새 폴더
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>이동</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem onSelect={() => setLabel("보관함에 옮겼어요")}>
              보관함으로 이동
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  )
}
