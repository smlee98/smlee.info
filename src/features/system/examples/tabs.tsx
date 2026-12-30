"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Example({
  variant = "line",
  orientation = "horizontal",
  selected = "overview",
  onEdit,
}: {
  selected?: string
  onEdit?: (next: { selected: string }) => void
  variant?: "default" | "line"
  orientation?: "horizontal" | "vertical"
} = {}) {
  return (
    <Tabs
      orientation={orientation}
      value={onEdit ? selected : undefined}
      defaultValue={selected}
      onValueChange={(selected) => onEdit?.({ selected })}
      className="w-full max-w-72"
    >
      <TabsList
        variant={variant}
        aria-label="프로젝트 메뉴"
        className="max-w-full [&_button]:min-h-11 [&_button]:text-[15px]"
      >
        <TabsTrigger value="overview">홈</TabsTrigger>
        <TabsTrigger value="activity">최근 본 프로젝트</TabsTrigger>
        <TabsTrigger value="people">설정</TabsTrigger>
      </TabsList>
      <TabsContent
        value="overview"
        className="grid min-h-20 content-start gap-1 px-2 text-[15px]/6 text-muted-foreground"
      >
        <strong className="text-lg text-foreground">작업 중인 프로젝트</strong>
        팀에서 함께 수정 중인 프로젝트를 모았어요.
      </TabsContent>
      <TabsContent
        value="activity"
        className="grid min-h-20 content-start gap-1 px-2 text-[15px]/6 text-muted-foreground"
      >
        <strong className="text-lg text-foreground">이번 주에 마친 작업</strong>
        최근 일주일 동안 작업 7건을 완료했어요.
      </TabsContent>
      <TabsContent
        value="people"
        className="grid min-h-20 content-start gap-1 px-2 text-[15px]/6 text-muted-foreground"
      >
        <strong className="text-lg text-foreground">팀 알림</strong>팀에 알림을
        보낼 조건을 정해요.
      </TabsContent>
    </Tabs>
  )
}
