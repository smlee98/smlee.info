"use client"

import { Switch } from "@/components/ui/switch"

export default function Example() {
  return (
    <div className="w-full max-w-72 overflow-hidden rounded-2xl border border-border/70 bg-card">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="bg-muted/60 text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-[40%] px-3 py-2.5 font-medium">
              문서
            </th>
            <th scope="col" className="px-2 py-2.5 font-medium">
              공개 상태
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-border/70">
            <th scope="row" className="px-3 py-3 font-medium break-keep">
              프로젝트 소개
            </th>
            <td className="h-14 px-2 py-2">
              <Switch size="sm" aria-label="공개 상태" defaultChecked />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
