"use client"

import { useState } from "react"
import { Users } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Surface } from "@/components/ui/surface"

export default function Example() {
  const [query, setQuery] = useState("")
  const [permission, setPermission] = useState("edit")
  const matched = "우리 팀 전체"
    .replaceAll(" ", "")
    .includes(query.replace(/\s+/g, ""))
  return (
    <Surface className="w-full max-w-68 space-y-3">
      <div className="space-y-1">
        <h3 className="font-semibold">공유 범위</h3>
        <p className="text-xs leading-5 text-muted-foreground">
          이 문서에 접근할 수 있는 사람
        </p>
      </div>
      <Input
        aria-label="공유 대상 검색"
        placeholder="이름이나 팀 검색"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <Surface
        level="secondary"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-2.5"
      >
        {matched ? (
          <>
            <span className="flex items-center gap-1.5 text-xs font-medium">
              <Users className="size-4 text-muted-foreground" aria-hidden />
              우리 팀 전체
            </span>
            <Surface level="tertiary" className="rounded-lg p-0 ring-0">
              <Select value={permission} onValueChange={setPermission}>
                <SelectTrigger
                  size="sm"
                  aria-label="우리 팀 권한"
                  className="rounded-lg border-transparent bg-transparent px-2 text-xs shadow-none"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" align="end">
                  <SelectItem value="edit">편집 가능</SelectItem>
                  <SelectItem value="read">읽기 전용</SelectItem>
                </SelectContent>
              </Select>
            </Surface>
          </>
        ) : (
          <p role="status" className="py-2 text-xs text-muted-foreground">
            일치하는 팀이 없어요.
          </p>
        )}
      </Surface>
    </Surface>
  )
}
