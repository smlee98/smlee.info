"use client"

import { useState } from "react"
import { Archive, Copy, Ellipsis } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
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
  const toastOptions = useToastOptions()
  const [pin, setPin] = useState(false)
  const [order, setOrder] = useState("latest")
  return (
    <div className="grid w-full max-w-64 justify-items-start gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <p className="text-sm font-medium">프로젝트 회의록</p>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            항목 정리
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            onSelect={() =>
              toast.success("즐겨찾기에 추가했어요.", toastOptions("favorite"))
            }
          >
            즐겨찾기에 추가
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              toast.success("사본을 만들었어요.", toastOptions("copy"))
            }
          >
            <Copy />
            복제
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() =>
              toast.success("보관함으로 옮겼어요.", toastOptions("archive"))
            }
          >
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
    </div>
  )
}
