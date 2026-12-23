"use client"

import { useState } from "react"
import { Check, ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Example() {
  const [scope, setScope] = useState("PDF")
  const [done, setDone] = useState(false)
  return (
    <ButtonGroup aria-label="내보내기">
      <Button onClick={() => setDone(true)}>
        {done && <Check />}
        {done ? "준비했어요" : scope + " 내보내기"}
      </Button>
      <ButtonGroupSeparator className="bg-white/40" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" aria-label="파일 형식">
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {["PDF", "CSV"].map((s) => (
            <DropdownMenuItem
              key={s}
              onSelect={() => {
                setScope(s)
                setDone(false)
              }}
            >
              {s}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}
