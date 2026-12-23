"use client"

import { useState } from "react"
import { Archive, Copy, Ellipsis } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Example() {
  const [label, setLabel] = useState("항목 정리")
  const [pin, setPin] = useState(false)
  const [order, setOrder] = useState("latest")
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          {label}
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => setLabel("즐겨찾기에 등록됨")}>
          즐겨찾기에 추가
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setLabel("사본을 만들었어요")}>
          <Copy />
          복제
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setLabel("보관함에 옮겼어요")}>
          <Archive />
          보관
        </DropdownMenuItem>
        <DropdownMenuCheckboxItem checked={pin} onCheckedChange={setPin}>
          상단에 고정
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>정렬</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={order} onValueChange={setOrder}>
              <DropdownMenuRadioItem value="latest">
                최신순
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="oldest">
                오래된순
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
