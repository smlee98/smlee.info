"use client"

import { useState } from "react"
import { Bell } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge, NotificationBadge } from "@/components/ui/badge"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/sml/button"

export function Notifications({
  initial = "bell",
  count = 8,
  variant = "destructive",
  size = "default",
  placement = "top",
}: {
  initial?: "bell" | "status"
  count?: 8 | 9 | 10 | 42 | 100 | 0
  variant?:
    "destructive" | "default" | "success" | "warning" | "info" | "outline"
  size?: "sm" | "default" | "lg"
  placement?: "top" | "bottom"
} = {}) {
  const [total, setTotal] = useState(count as number)
  const [read, setRead] = useState(initial === "status")
  const unread = read ? 0 : total
  return (
    <div className="grid w-full max-w-72 gap-4">
      <div className="flex items-center gap-3">
        <strong className="me-auto text-lg">새 소식</strong>
        <Badge
          variant={read ? "success" : "warning"}
          className="h-7 px-3 text-[13px]"
        >
          {read ? "읽음" : "읽지 않음"}
        </Badge>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              aria-label={`새 소식 ${unread}개`}
            >
              <NotificationBadge
                count={unread}
                variant={variant}
                placement={placement}
                className={
                  size === "sm"
                    ? "h-3.5 min-w-3.5 text-[9px]"
                    : size === "lg"
                      ? "h-5 min-w-5 text-xs"
                      : undefined
                }
                aria-hidden
              >
                <Avatar>
                  <AvatarFallback className="bg-background text-muted-foreground">
                    <Bell size={18} />
                  </AvatarFallback>
                </Avatar>
              </NotificationBadge>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-fit max-w-[calc(100vw_-_2rem)] px-4 py-3 text-sm"
            aria-label="새 소식"
          >
            {unread
              ? `읽지 않은 소식이 ${unread}개 있어요.`
              : "새 소식을 모두 읽었어요."}
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            setRead(false)
            setTotal(unread + 1)
          }}
        >
          새 소식 받기
        </Button>
        <Button disabled={read || !unread} onClick={() => setRead(true)}>
          모두 읽기
        </Button>
      </div>
    </div>
  )
}
