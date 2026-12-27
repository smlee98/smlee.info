"use client"

import { Bell } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { NotificationBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function Example({
  count = 8,
  variant = "destructive",
  size = "default",
  placement = "top",
}: {
  count?: 8 | 9 | 10 | 42 | 100 | 0
  variant?:
    "destructive" | "default" | "success" | "warning" | "info" | "outline"
  size?: "sm" | "default" | "lg"
  placement?: "top" | "bottom"
} = {}) {
  return (
    <div className="flex items-center gap-5">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={`새 소식 ${count}개`}
          >
            <NotificationBadge
              count={count}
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
          {count
            ? `읽지 않은 소식이 ${count}개 있어요.`
            : "새 소식을 모두 읽었어요."}
        </PopoverContent>
      </Popover>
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
