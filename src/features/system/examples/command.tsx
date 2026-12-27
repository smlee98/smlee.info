"use client"

import { useState } from "react"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function Example() {
  const [open, setOpen] = useState(false)
  const [choice, setChoice] = useState("")
  const [search, setSearch] = useState("")
  const query = search.trim().normalize()
  return (
    <div className="grid w-full max-w-64 justify-items-center gap-3 text-center">
      <div className="grid gap-1">
        <p className="text-sm font-semibold">작업 공간에서 찾기</p>
        <p className="text-xs text-muted-foreground">
          새 문서 · 프로젝트 · 팀 설정
        </p>
      </div>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) setSearch("")
          setOpen(next)
        }}
      >
        <DialogTrigger asChild>
          <Button variant="secondary">
            <Search />
            {choice || "빠른 이동"}
          </Button>
        </DialogTrigger>
        <DialogContent className="p-3" showCloseButton={false}>
          <DialogTitle className="sr-only">빠른 이동</DialogTitle>
          <DialogDescription className="sr-only">
            검색하거나 방향키로 이동하세요.
          </DialogDescription>
          <Command
            label="페이지 찾기"
            onKeyDownCapture={(e) => {
              if (
                (e.nativeEvent.isComposing || e.keyCode === 229) &&
                ["Enter", "ArrowUp", "ArrowDown"].includes(e.key)
              )
                e.stopPropagation()
            }}
          >
            <CommandInput
              value={search}
              onValueChange={setSearch}
              placeholder="페이지 이름"
            />
            <CommandList>
              <CommandEmpty>일치하는 페이지가 없어요.</CommandEmpty>
              <CommandGroup heading="작업 공간">
                {[
                  "새 문서",
                  "대시보드",
                  "프로젝트",
                  "프로젝트 설정",
                  "팀 설정",
                ].map((item) => {
                  const match = query ? item.indexOf(query) : -1
                  return (
                    <CommandItem
                      key={item}
                      value={item}
                      aria-label={item}
                      className="group/command min-h-10 px-3 pointer-coarse:min-h-11"
                      onSelect={() => {
                        setChoice(item)
                        setOpen(false)
                      }}
                    >
                      <span>
                        {match < 0 ? (
                          item
                        ) : (
                          <>
                            {item.slice(0, match)}
                            <mark className="bg-transparent font-semibold text-(--ui-secondary-fg,var(--foreground))">
                              {query}
                            </mark>
                            {item.slice(match + query.length)}
                          </>
                        )}
                      </span>
                      <CommandShortcut
                        aria-hidden
                        className="invisible group-data-[selected=true]/command:visible"
                      >
                        Enter
                      </CommandShortcut>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </div>
  )
}
