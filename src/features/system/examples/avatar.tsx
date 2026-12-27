"use client"

import { UserRound } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function Example({
  size = "lg",
  square = false,
  fallback = false,
  src,
  status = "none",
}: {
  size?: "lg" | "default" | "sm"
  square?: boolean
  fallback?: boolean
  src?: string
  status?: "none" | "online" | "away"
} = {}) {
  return (
    <div className="flex items-center gap-3">
      <span className="relative inline-flex">
        <Avatar size={size} className={square ? "rounded-xl" : undefined}>
          {!fallback && (
            <AvatarImage
              alt="푸른 산"
              src={
                src ??
                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%2394bcff'/%3E%3Ccircle cx='26' cy='13' r='6' fill='%23fffed2'/%3E%3Cpath d='M0 30 Q10 5 40 30V40H0' fill='%233c78ec'/%3E%3Cpath d='M0 38 Q20 20 40 23V40H0' fill='%23184088'/%3E%3C/svg%3E"
              }
            />
          )}
          <AvatarFallback
            role="img"
            aria-label="푸른 산"
            className="bg-blue-100 text-blue-900"
          >
            산
          </AvatarFallback>
        </Avatar>
        {status !== "none" && (
          <span
            role="img"
            aria-label={status === "online" ? "온라인" : "자리 비움"}
            className={
              status === "online"
                ? "absolute right-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-[color:var(--ui-avatar-surface,var(--background))]"
                : "absolute right-0 bottom-0 size-2.5 rounded-full bg-amber-400 ring-2 ring-[color:var(--ui-avatar-surface,var(--background))]"
            }
          />
        )}
      </span>
      <Avatar>
        <AvatarFallback className="bg-purple-100 text-purple-900">
          윤
        </AvatarFallback>
      </Avatar>
      <Avatar size="sm" className="rounded-lg">
        <AvatarFallback className="bg-muted text-muted-foreground ring-1 ring-border ring-inset">
          <UserRound aria-hidden size={16} />
          <span className="sr-only">기본 프로필</span>
        </AvatarFallback>
      </Avatar>
    </div>
  )
}
