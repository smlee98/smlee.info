"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PropertyTable } from "@/components/ui/table"

export default function Example() {
  return (
    <PropertyTable
      subject="작업"
      property="작업 상태"
      rows={[
        {
          label: "가입 화면",
          control: (
            <Select defaultValue="진행 중">
              <SelectTrigger
                size="sm"
                className="w-full font-medium pointer-coarse:min-h-11"
                aria-label="가입 화면 작업 상태"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" collisionPadding={10}>
                {["대기 중", "진행 중", "완료"].map((value) => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ),
        },
      ]}
    />
  )
}
