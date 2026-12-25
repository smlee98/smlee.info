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
    <div className="w-full max-w-72 overflow-hidden rounded-2xl border border-border/70 bg-card">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="bg-muted/60 text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-[40%] px-3 py-2.5 font-medium">
              작업
            </th>
            <th scope="col" className="px-2 py-2.5 font-medium">
              작업 상태
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-border/70">
            <th scope="row" className="px-3 py-3 font-medium break-keep">
              가입 화면
            </th>
            <td className="h-14 px-2 py-2">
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
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
