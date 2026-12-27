"use client"

import { useId } from "react"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

export default function Example() {
  const id = useId()
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      resizeTargetMinimumSize={{ coarse: 40, fine: 24 }}
      className="min-h-28 max-w-64 overflow-hidden rounded-2xl border bg-background"
    >
      <ResizablePanel id={id + "-left"} defaultSize="52%" minSize="25%">
        <div className="grid size-full place-items-center text-xs">
          미리보기
        </div>
      </ResizablePanel>
      <ResizableHandle
        withHandle
        aria-label="패널 너비 조절"
        title="두 번 눌러 처음 너비로 돌리기"
      />
      <ResizablePanel id={id + "-right"} defaultSize="48%" minSize="25%">
        <div className="grid size-full place-items-center bg-muted text-xs">
          설정
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
