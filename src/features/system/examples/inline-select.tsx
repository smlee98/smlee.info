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
    <div className="flex flex-wrap items-center gap-1 text-sm">
      매{" "}
      <Select defaultValue="월요일">
        <SelectTrigger
          size="sm"
          className="border-transparent bg-muted shadow-none"
          aria-label="요일"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value="월요일">월요일</SelectItem>
          <SelectItem value="수요일">수요일</SelectItem>
          <SelectItem value="금요일">금요일</SelectItem>
        </SelectContent>
      </Select>
      에 알려줘요.
    </div>
  )
}
