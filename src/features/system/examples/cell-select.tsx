"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function Example() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-card px-3 py-1.5">
      <span className="text-sm">작업 상태</span>
      <Select defaultValue="진행 중">
        <SelectTrigger size="sm" aria-label="작업 상태">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value="대기 중">대기 중</SelectItem>
          <SelectItem value="진행 중">진행 중</SelectItem>
          <SelectItem value="완료">완료</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
