"use client"

import { useState } from "react"
import { Blocks, NotebookText } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function Example() {
  const [section, select] = useState("컴포넌트")
  const [folder, setFolder] = useState("내 문서")
  const documents =
    section === "블로그"
      ? ["날짜 입력 다듬기", "처음 만드는 차트"]
      : folder === "보관함"
        ? ["버튼 초안", "이전 색상표", "버전 1 안내", "아이콘 원본"]
        : ["버튼 사용법", "입력창 규칙", "색상 가이드"]
  return (
    <SidebarProvider
      defaultOpen={false}
      keyboardShortcut={false}
      persistOpenState={false}
      className="relative min-h-36 max-w-full overflow-hidden rounded-2xl bg-card shadow-xs md:min-h-52"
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
                aria-label="컴포넌트"
                tooltip={"컴포넌트 · " + folder}
                isActive={section === "컴포넌트"}
                aria-pressed={section === "컴포넌트"}
                onClick={() => select("컴포넌트")}
              >
                <Blocks />
                <span>컴포넌트</span>
              </SidebarMenuButton>
              {section === "컴포넌트" && (
                <SidebarMenuSub className="my-1">
                  {["내 문서", "보관함"].map((item) => (
                    <SidebarMenuSubItem key={item}>
                      <SidebarMenuSubButton asChild isActive={folder === item}>
                        <button
                          type="button"
                          aria-current={folder === item ? "page" : undefined}
                          onClick={() => setFolder(item)}
                          className="w-full pointer-coarse:h-10"
                        >
                          {item}
                        </button>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              )}
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                aria-label="블로그"
                tooltip="블로그"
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
            {section}{" "}
            <span className="font-normal text-muted-foreground md:hidden">
              · 메뉴
            </span>
          </span>
        </div>
        <div className="grid gap-1 px-2 pt-2 text-sm">
          <strong>{section === "블로그" ? "블로그 초안" : folder}</strong>
          <span className="text-xs text-muted-foreground">
            {section === "블로그"
              ? "발행을 기다리는 글 "
              : folder === "보관함"
                ? "보관한 문서 "
                : "최근에 편집한 파일 "}
            {documents.length}개
          </span>
          <ul className="mt-1 divide-y divide-border/60 text-xs">
            {documents.map((title) => (
              <li key={title} className="py-1.5 break-keep">
                {title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SidebarProvider>
  )
}
