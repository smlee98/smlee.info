"use client"

import { useState } from "react"
import { Ellipsis } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const path = ["처음", "프로젝트", "컴포넌트", "탐색"]
export default function Example() {
  const [folder, select] = useState("탐색")
  const [prior, setPrior] = useState<string>()
  function visit(next: string) {
    setPrior(folder)
    select(next)
  }
  const child = path[path.indexOf(folder) + 1]
  const parent = path[path.indexOf(folder) - 1]
  return (
    <div className="grid gap-2">
      <Breadcrumb>
        <BreadcrumbList className="gap-1 text-[15px] sm:gap-1.5">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <button
                className="min-h-11"
                type="button"
                onClick={() => visit("처음")}
              >
                홈
              </button>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="tertiary"
                  size="icon-lg"
                  aria-label="폴더 이동"
                >
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {path
                  .slice(1)
                  .filter((item) => item !== folder)
                  .map((item) => (
                    <DropdownMenuItem key={item} onSelect={() => visit(item)}>
                      {item}
                    </DropdownMenuItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          {parent && parent !== "처음" && (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <button
                    type="button"
                    className="rounded-md py-3 focus-visible:outline-2 focus-visible:outline-ring"
                    onClick={() => visit(parent)}
                  >
                    {parent}
                  </button>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          )}
          <BreadcrumbItem>
            <BreadcrumbPage>{folder}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-2 border-t pt-2">
        <span className="text-[15px] font-semibold">{folder}</span>
        {child ? (
          <Button variant="ghost" onClick={() => visit(child)}>
            {child} 열기
          </Button>
        ) : (
          <span className="text-[14px] text-muted-foreground">
            탭, 메뉴, 페이지 이동
          </span>
        )}
      </div>
      {prior && (
        <Button
          variant="ghost"
          className="justify-self-start"
          onClick={() => visit(prior)}
        >
          {prior}로 돌아가기
        </Button>
      )}
    </div>
  )
}
