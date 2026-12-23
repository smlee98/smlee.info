"use client"

import { UserRound } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function Example({
  size = "lg",
  square = false,
}: { size?: "lg" | "default" | "sm"; square?: boolean } = {}) {
  return (
    <div className="flex items-center gap-3">
      <Avatar size={size} className={square ? "rounded-xl" : undefined}>
        <AvatarImage
          alt="푸른 산"
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%2394bcff'/%3E%3Ccircle cx='26' cy='13' r='6' fill='%23fffed2'/%3E%3Cpath d='M0 30 Q10 5 40 30V40H0' fill='%233c78ec'/%3E%3Cpath d='M0 38 Q20 20 40 23V40H0' fill='%23184088'/%3E%3C/svg%3E"
        />
        <AvatarFallback>산</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback className="bg-purple-200 text-purple-900">
          윤
        </AvatarFallback>
      </Avatar>
      <Avatar size="sm" className="rounded-lg">
        <AvatarFallback className="bg-background">
          <UserRound size={16} />
        </AvatarFallback>
      </Avatar>
    </div>
  )
}
