"use client"

import { useState } from "react"

import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/sml/button"

export function Subscription({
  initial = "surface",
}: { initial?: "surface" | "separator" } = {}) {
  const [tint, setTint] = useState(initial === "surface")
  const [lines, setLines] = useState(initial === "separator")
  const [annual, setAnnual] = useState(false)
  const [permission, setPermission] = useState("edit")
  const [query, setQuery] = useState("")
  return (
    <div className="grid w-full max-w-80 gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          aria-pressed={tint}
          variant={tint ? "secondary" : "ghost"}
          onClick={() => setTint(!tint)}
        >
          배경 바꾸기
        </Button>
        <Button
          aria-pressed={lines}
          variant={lines ? "secondary" : "ghost"}
          onClick={() => setLines(!lines)}
        >
          {lines ? "구분선 숨기기" : "구분선 보기"}
        </Button>
      </div>
      <div
        className={
          "grid gap-4 rounded-[20px] px-4 py-5 text-sm tabular-nums " +
          (tint ? "bg-muted" : "bg-background")
        }
      >
        {initial === "surface" ? (
          <div className="grid gap-3">
            <strong className="text-lg">공유 범위</strong>
            <input
              className="min-h-11 w-full min-w-0 rounded-xl bg-background px-3 text-sm"
              aria-label="공유 대상 검색"
              placeholder="이름이나 팀 검색"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {lines && <Separator />}
            {"우리 팀 전체"
              .replaceAll(" ", "")
              .includes(query.replaceAll(" ", "")) ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>우리 팀 전체</span>
                <select
                  aria-label="우리 팀 권한"
                  className="min-h-11 rounded-xl bg-background px-2"
                  value={permission}
                  onChange={(event) => setPermission(event.target.value)}
                >
                  <option value="edit">편집 가능</option>
                  <option value="read">읽기 전용</option>
                </select>
              </div>
            ) : (
              <p role="status">일치하는 팀이 없어요.</p>
            )}
          </div>
        ) : (
          <>
            {" "}
            <strong className="text-lg">이용권</strong>
            <div
              role="group"
              aria-label="이용권 선택"
              className="flex items-center gap-2"
            >
              <Button
                variant="ghost"

                className="flex-1 px-1 text-muted-foreground aria-pressed:bg-foreground/10 aria-pressed:font-semibold aria-pressed:text-foreground"
                aria-pressed={!annual}
                onClick={() => setAnnual(false)}
              >
                월간 이용권
              </Button>
              {lines && (
                <Separator
                  orientation="vertical"
                  className="h-4 data-vertical:self-center"
                />
              )}
              <Button
                variant="ghost"

                className="flex-1 px-1 text-muted-foreground aria-pressed:bg-foreground/10 aria-pressed:font-semibold aria-pressed:text-foreground"
                aria-pressed={annual}
                onClick={() => setAnnual(true)}
              >
                연간 이용권
              </Button>
            </div>
            {lines && <Separator decorative={false} />}
            <div className="flex h-8 items-center justify-between px-2 font-semibold">
              <span>합계</span>
              <span role="status">{annual ? "99,000원" : "9,900원"}</span>
            </div>
          </>
        )}{" "}
      </div>
    </div>
  )
}
