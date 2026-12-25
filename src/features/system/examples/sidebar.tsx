"use client"

import { useState } from "react"
import { Blocks, NotebookText } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function Example() {
  const [section, select] = useState("컴포넌트")
  return (
    <SidebarProvider
      defaultOpen={false}
      keyboardShortcut={false}
      persistOpenState={false}
      className="relative min-h-40 max-w-full overflow-hidden rounded-2xl bg-card shadow-xs"
      style={{ "--sidebar-width": "9rem" } as React.CSSProperties}
    >
      <Sidebar
        collapsible="icon"
        variant="floating"
        className="absolute h-full"
      >
        <SidebarContent>
          <SidebarMenu className="p-2">
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                isActive={section === "컴포넌트"}
                aria-pressed={section === "컴포넌트"}
                onClick={() => select("컴포넌트")}
              >
                <Blocks />
                <span>컴포넌트</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                isActive={section === "블로그"}
                aria-pressed={section === "블로그"}
                onClick={() => select("블로그")}
              >
                <NotebookText />
                <span>블로그</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <div className="min-w-0 flex-1 p-2">
        <div className="flex items-center gap-1 text-xs font-medium">
          <SidebarTrigger aria-label="사이드바 토글" />
          <span>
            작업실{" "}
            <span className="font-normal text-muted-foreground md:hidden">
              · 메뉴
            </span>
          </span>
        </div>
        <div className="grid gap-1 p-2 pt-3 text-sm">
          <strong>{section === "블로그" ? "블로그 초안" : "내 문서"}</strong>
          <span className="text-xs text-muted-foreground">
            {section === "블로그"
              ? "발행을 기다리는 글 2개"
              : "최근에 편집한 파일 3개"}
          </span>
        </div>
      </div>
    </SidebarProvider>
  )
}
