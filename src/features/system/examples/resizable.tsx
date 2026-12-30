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
      className="min-h-40 max-w-80 overflow-hidden rounded-[20px] bg-muted/50"
    >
      <ResizablePanel id={id + "-left"} defaultSize="52%" minSize="30%">
        <div className="grid size-full place-items-center px-2 text-sm font-semibold">
          <div className="grid w-full gap-2">
            <span>미리보기</span>
            <span className="h-2 w-full rounded-full bg-foreground/10" />
            <span className="h-2 w-2/3 rounded-full bg-foreground/10" />
          </div>
        </div>
      </ResizablePanel>
      <ResizableHandle
        className="bg-foreground/20 after:w-11 focus-visible:after:w-1 focus-visible:after:bg-primary active:after:w-1 active:after:bg-primary data-[separator=active]:after:w-1 data-[separator=active]:after:bg-primary"
        aria-label="패널 너비 조절"
        title="두 번 눌러 처음 너비로 돌리기"
      />
      <ResizablePanel id={id + "-right"} defaultSize="48%" minSize="30%">
        <div className="grid size-full place-items-center bg-muted px-2 text-sm font-semibold">
          <div className="grid w-full gap-2">
            <span>설정</span>
            <span className="rounded-lg bg-background px-2 py-1 text-[13px]">
              여백
            </span>
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
