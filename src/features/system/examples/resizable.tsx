"use client"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

export default function Example() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="min-h-28 max-w-64 overflow-hidden rounded-2xl border bg-background"
    >
      <ResizablePanel id="left" defaultSize="52%" minSize="25%">
        <div className="grid size-full place-items-center text-xs">
          미리보기
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="패널 너비 조절" />
      <ResizablePanel id="right" minSize="25%">
        <div className="grid size-full place-items-center bg-muted text-xs">
          설정
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
