"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import {
  ArrowUpRight,
  ChevronRight,
  Ellipsis,
  FileText,
  Folder,
  Layers3,
} from "lucide-react"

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

const trail = ["작업실", "프로젝트", "디자인 시스템", "가이드"] as const
type FolderName = (typeof trail)[number]
const folders = [
  ["프로젝트", "팀 소식"],
  ["디자인 시스템", "포트폴리오"],
  ["가이드", "릴리즈 노트"],
  ["컴포넌트 사용법", "접근성 체크리스트"],
]

export default function Example({
  onNavigate,
}: { onNavigate?: (folder: FolderName) => void } = {}) {
  const title = useId()
  const [depth, setDepth] = useState(3)
  const focusAfter = useRef(false)
  const choseMenu = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    if (focusAfter.current) {
      focusAfter.current = false
      heading.current?.focus({ preventScroll: true })
    }
  }, [depth])
  function move(to: number) {
    focusAfter.current = true
    setDepth(to)
    onNavigate?.(trail[to])
  }
  const mid = trail.slice(1, depth)
  return (
    <section
      data-block-preview="breadcrumbs"
      aria-labelledby={title}
      className="studio-block max-w-[50rem] overflow-hidden"
    >
      <header className="flex items-center gap-2.5 border-b border-border/65 bg-muted/20 px-4 py-3.5">
        <span className="studio-block-icon grid">
          <Layers3 aria-hidden size={16} />
        </span>
        <span id={title} className="text-sm font-semibold">
          문서 보관함
        </span>
      </header>
      <div className="min-w-0 p-[clamp(0.875rem,4cqw,1.5rem)]">
        <Breadcrumb aria-label="폴더 경로">
          <BreadcrumbList className="min-w-0 flex-nowrap gap-1.5 text-[13px] @min-[30rem]:gap-2">
            {depth > 0 && (
              <>
                <BreadcrumbItem className="shrink-0">
                  <BreadcrumbLink asChild>
                    <button
                      type="button"
                      onClick={() => move(0)}
                      className="min-h-8 rounded-md px-1 py-1 text-start focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-10"
                    >
                      {trail[0]}
                    </button>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            {mid.length > 0 && (
              <>
                <BreadcrumbItem className="shrink-0 @min-[30rem]:hidden">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="tertiary"
                        aria-label="중간 경로 펼치기"
                        aria-description={mid.length + "개 경로"}
                      >
                        <Ellipsis aria-hidden />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      onCloseAutoFocus={(e) => {
                        if (choseMenu.current) {
                          e.preventDefault()
                          choseMenu.current = false
                          heading.current?.focus({ preventScroll: true })
                        }
                      }}
                    >
                      {mid.map((folder, i) => (
                        <DropdownMenuItem
                          key={folder}
                          onSelect={() => {
                            choseMenu.current = true
                            move(i + 1)
                          }}
                        >
                          <Folder aria-hidden />
                          {folder}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="@min-[30rem]:hidden" />
                {mid.map((folder, i) => (
                  <li
                    key={folder}
                    className="hidden items-center gap-2 @min-[30rem]:inline-flex"
                  >
                    <BreadcrumbLink asChild>
                      <button
                        type="button"
                        onClick={() => move(i + 1)}
                        className="rounded-md px-1 py-1 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {folder}
                      </button>
                    </BreadcrumbLink>
                    <ChevronRight
                      aria-hidden
                      className="size-3.5 text-muted-foreground/70"
                    />
                  </li>
                ))}
              </>
            )}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate font-semibold">
                {trail[depth]}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h3
          ref={heading}
          tabIndex={-1}
          className="mt-4 w-fit max-w-full rounded-lg text-xl/7 font-semibold tracking-tight break-keep outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {trail[depth]}
        </h3>
        <ul
          aria-label="폴더 내용"
          className="mt-3 divide-y divide-border/60 border-t border-border/60"
        >
          {folders[depth].map((name, i) => {
            const canNavigate = depth < trail.length - 1 && i === 0
            const Icon = depth === trail.length - 1 ? FileText : Folder
            return (
              <li key={name} className="py-1">
                {canNavigate ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => move(depth + 1)}
                    className="w-full justify-between px-2"
                  >
                    <span className="flex items-center gap-2 text-start">
                      <Icon aria-hidden className="text-muted-foreground" />
                      {name}
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="text-muted-foreground"
                    />
                  </Button>
                ) : (
                  <span className="flex min-h-10 items-center gap-2 px-2 text-[13px]/5 break-keep text-muted-foreground">
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {name}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
