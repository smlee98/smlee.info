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
  const parent = path[path.indexOf(folder) - 1]
  return (
    <Breadcrumb>
      <BreadcrumbList className="gap-1 text-[13px] sm:gap-1.5">
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <button type="button" onClick={() => select("처음")}>
              홈
            </button>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="tertiary" size="icon-sm" aria-label="폴더 이동">
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {path
                .slice(1)
                .filter((item) => item !== folder)
                .map((item) => (
                  <DropdownMenuItem key={item} onSelect={() => select(item)}>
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
                  className="rounded-md py-2 focus-visible:outline-2 focus-visible:outline-ring"
                  onClick={() => select(parent)}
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
  )
}
