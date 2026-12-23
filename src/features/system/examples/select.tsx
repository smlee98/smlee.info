"use client"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function Example() {
  return (
    <div className="grid w-full max-w-64 gap-1.5">
      <span className="text-sm font-medium">알림 주기</span>
      <Select defaultValue="weekly" name="frequency">
        <SelectTrigger aria-label="알림 주기" className="w-full">
          <SelectValue placeholder="주기를 선택해 주세요" />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          <SelectGroup>
            <SelectLabel>이메일 요약</SelectLabel>
            <SelectItem value="daily">매일</SelectItem>
            <SelectItem value="weekly">매주</SelectItem>
            <SelectItem value="monthly">매월</SelectItem>
            <SelectItem value="off" disabled>
              받지 않기
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
