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
      <TabsList variant={variant} aria-label="프로젝트 메뉴">
        <TabsTrigger value="overview">홈</TabsTrigger>
        <TabsTrigger value="activity">최근 본 프로젝트</TabsTrigger>
        <TabsTrigger value="people">설정</TabsTrigger>
      </TabsList>
      <TabsContent
        value="overview"
        className="min-h-10 px-2 text-sm text-muted-foreground"
      >
        작업 중인 프로젝트를 모아봤어요.
      </TabsContent>
      <TabsContent
        value="activity"
        className="min-h-10 px-2 text-sm text-muted-foreground"
      >
        최근 일주일 동안 작업 7건을 완료했어요.
      </TabsContent>
      <TabsContent
        value="people"
        className="min-h-10 px-2 text-sm text-muted-foreground"
      >
        팀에 알림을 보낼 조건을 정해요.
      </TabsContent>
    </Tabs>
  )
}
