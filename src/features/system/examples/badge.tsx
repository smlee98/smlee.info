"use client"

import { Bell } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { NotificationBadge } from "@/components/ui/badge"

export default function Example({
  count = 8,
}: { count?: 8 | 9 | 10 | 42 | 100 | 0 } = {}) {
  return (
    <div className="flex items-center gap-5">
      <NotificationBadge count={count} aria-label={"새 소식 " + count + "개"}>
        <Avatar>
          <AvatarFallback className="bg-background text-muted-foreground">
            <Bell size={18} />
          </AvatarFallback>
        </Avatar>
      </NotificationBadge>
      <NotificationBadge
        placement="bottom"
        className="end-0 bottom-0 bg-emerald-500"
        aria-label="접속 중"
      >
        <Avatar>
          <AvatarFallback className="bg-blue-200 text-blue-900">
            민
          </AvatarFallback>
        </Avatar>
      </NotificationBadge>
    </div>
  )
}
