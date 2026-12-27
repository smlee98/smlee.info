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
    <div className="max-w-full text-center text-sm leading-8 break-keep">
      매주{" "}
      <Select defaultValue="월요일">
        <SelectTrigger
          size="sm"
          className="inline-flex max-w-full border-transparent bg-muted align-middle shadow-none pointer-coarse:min-h-11"
          aria-label="요일"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value="월요일">월요일</SelectItem>
          <SelectItem value="수요일">수요일</SelectItem>
          <SelectItem value="금요일">금요일</SelectItem>
          <SelectItem value="화요일과 목요일">화요일과 목요일</SelectItem>
        </SelectContent>
      </Select>
      <span className="ms-0.5 align-middle">에 알려줘요.</span>
    </div>
  )
}
