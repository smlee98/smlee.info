"use client"

import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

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
export default function Example({
  max = 3,
  people = participants,
}: { max?: 3 | 2 | 4 | 5; people?: readonly string[] } = {}) {
  const hidden = people.slice(max)
  return (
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
              {name}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
