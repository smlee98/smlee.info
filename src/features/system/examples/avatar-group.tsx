"use client"

import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

const people = ["이승민", "김유진", "박진우", "최현수", "이연우"]
const colors = [
  "bg-sky-100 text-sky-900",
  "bg-orange-100 text-orange-900",
  "bg-violet-100 text-violet-900",
  "bg-teal-100 text-teal-900",
  "bg-rose-100 text-rose-900",
]
function portrait(name: string, i: number) {
  return (
    <Avatar key={name}>
      <AvatarFallback className={colors[i]}>{name[1]}</AvatarFallback>
    </Avatar>
  )
}
export default function Example({ max = 3 }: { max?: 3 | 2 | 4 | 5 } = {}) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="참여자 5명 보기"
        className="rounded-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <AvatarGroup max={max}>{people.map(portrait)}</AvatarGroup>
      </PopoverTrigger>
      <PopoverContent aria-label="참여자" className="w-48 gap-2 p-3">
        <ul className="space-y-2">
          {people.map((name, i) => (
            <li key={name} className="flex items-center gap-3 text-sm">
              {portrait(name, i)}
              {name}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
