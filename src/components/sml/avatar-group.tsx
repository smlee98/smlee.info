"use client"

import { useState } from "react"

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/sml/button"

const participants = ["이승민", "김유진", "박진우", "최현수", "이연우"]
const colors = [
  "bg-sky-100 text-sky-900",
  "bg-orange-100 text-orange-900",
  "bg-violet-100 text-violet-900",
  "bg-teal-100 text-teal-900",
  "bg-rose-100 text-rose-900",
]
function portrait(name: string, i: number) {
  return (
    <Avatar key={name + ":" + i} aria-hidden>
      <AvatarFallback className={colors[i % colors.length]}>
        {name[1] ?? name[0]}
      </AvatarFallback>
    </Avatar>
  )
}
export function Participants({
  initial = "group",
  size = "lg",
  square = false,
  fallback = false,
  src,
  status = "none",
  max = 3,
  people = participants,
}: {
  initial?: "single" | "group"
  size?: "lg" | "default" | "sm"
  square?: boolean
  fallback?: boolean
  src?: string
  status?: "none" | "online" | "away"
  max?: 3 | 2 | 4 | 5
  people?: readonly string[]
} = {}) {
  const [group, setGroup] = useState(initial === "group")
  const [focus, setFocus] = useState(0)
  const current = people[focus] ?? people[0]
  const hidden = people.slice(max)
  return (
    <div className="grid w-full max-w-72 gap-4">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-lg">{group ? "팀 참여자" : "내 프로필"}</strong>
        <Button variant="ghost" onClick={() => setGroup(!group)}>
          {group ? "한 명 보기" : "팀 보기"}
        </Button>
      </div>
      <div className="flex items-center gap-3">
        {group ? (
          <Popover>
            <PopoverTrigger
              aria-label={"참여자 " + people.length + "명 보기"}
              aria-description={
                hidden.length ? "숨은 참여자: " + hidden.join(", ") : undefined
              }
              className="rounded-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <AvatarGroup as="span" max={max}>
                {people.map(portrait)}
              </AvatarGroup>
            </PopoverTrigger>
            <PopoverContent aria-label="참여자" className="w-48 gap-2 p-3">
              <ul className="space-y-2">
                {people.map((name, i) => (
                  <li
                    key={name + ":" + i}
                    className="flex items-center gap-3 text-sm wrap-anywhere"
                  >
                    {portrait(name, i)}
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setFocus(i)
                        setGroup(false)
                      }}
                    >
                      {name}
                    </Button>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        ) : (
          <Avatar size={size} className={square ? "rounded-xl" : undefined}>
            {!fallback && src && (
              <AvatarImage src={src} alt={current ?? "프로필"} />
            )}
            <AvatarFallback>{current?.slice(1) ?? "?"}</AvatarFallback>
          </Avatar>
        )}
        <div className="grid gap-1">
          <strong>{group ? people.length + "명" : current}</strong>
          <span className="text-[13px] text-muted-foreground">
            {group
              ? "목록 보기"
              : status === "none"
                ? "팀원"
                : status === "online"
                  ? "온라인"
                  : "자리 비움"}
          </span>
        </div>
      </div>
    </div>
  )
}
