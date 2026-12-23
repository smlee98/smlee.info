"use client"

import Link from "next/link"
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
              <SidebarMenuButton asChild isActive>
                <Link href="/components">
                  <Blocks />
                  <span>컴포넌트</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link href="/blog">
                  <NotebookText />
                  <span>블로그</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <div className="min-w-0 flex-1 p-2">
        <div className="flex items-center gap-1 text-xs font-medium">
          <SidebarTrigger aria-label="사이드바 토글" />
          작업실
        </div>
        <div className="grid gap-1 p-2 pt-4 text-sm">
          <strong>내 문서</strong>
          <span className="text-xs text-muted-foreground">
            최근에 편집한 파일 3개
          </span>
        </div>
      </div>
    </SidebarProvider>
  )
}
