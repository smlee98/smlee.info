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
  const [parent, setParent] = useState<string>()
  const back = () => {
    setSearch(parent ?? "")
    setParent(undefined)
  }
  const query = search.trim().normalize()
  return (
    <div className="grid w-full max-w-64 justify-items-center gap-3 text-center">
      <div className="grid gap-1">
        <p className="text-sm font-semibold">
          {choice || "작업 공간에서 찾기"}
        </p>
        <p className="text-xs text-muted-foreground">
          {choice ? "작업 공간에서 열었어요." : "새 문서, 프로젝트, 팀 설정"}
        </p>
      </div>
      {choice && (
        <div className="grid w-full gap-2 text-start text-[15px]">
          <span className="font-semibold">
            {choice.includes("설정")
              ? "알림과 권한"
              : choice === "새 문서"
                ? "제목 없는 문서"
                : "최근 작업"}
          </span>
          {choice === "새 문서" ? (
            <textarea
              className="min-h-20 rounded-xl bg-muted p-3"
              aria-label="본문"
            />
          ) : (
            <span className="text-muted-foreground">
              {choice.includes("설정")
                ? "팀원 초대와 공유 범위"
                : "디자인 검토와 출시 준비"}
            </span>
          )}
        </div>
      )}
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (next) {
            setSearch("")
            setParent(undefined)
          }
          setOpen(next)
        }}
      >
        <DialogTrigger asChild>
          <Button variant="secondary" className="min-h-11">
            <Search />
            {choice || "빠른 이동"}
          </Button>
        </DialogTrigger>
        <DialogContent className="p-3" showCloseButton={false}>
          <DialogTitle className="sr-only">빠른 이동</DialogTitle>
          <DialogDescription className="sr-only">
            검색하거나 방향키로 이동하세요.
          </DialogDescription>
          {parent !== undefined && (
            <Button variant="ghost" onClick={back}>
              {parent
                ? parent + " 검색으로 돌아가기"
                : "전체 명령으로 돌아가기"}
            </Button>
          )}
          <Command
            label="페이지 찾기"
            onKeyDownCapture={(e) => {
              if (
                parent !== undefined &&
                !e.nativeEvent.isComposing &&
                (e.key === "Escape" || (e.key === "Backspace" && !search))
              ) {
                e.preventDefault()
                e.stopPropagation()
                back()
                return
              }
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
                {(parent !== undefined
                  ? ["새 프로젝트", "보관한 프로젝트", "프로젝트 설정"]
                  : [
                      "새 문서",
                      "대시보드",
                      "프로젝트",
                      "프로젝트 설정",
                      "팀 설정",
                      "프로젝트 작업",
                    ]
                ).map((item) => {
                  const match = query ? item.indexOf(query) : -1
                  return (
                    <CommandItem
                      key={item}
                      value={item}
                      aria-label={item}
                      className="group/command min-h-11 px-3 text-[15px] pointer-coarse:min-h-11"
                      onSelect={() => {
                        if (item === "프로젝트 작업") {
                          setParent(search)
                          setSearch("")
                          return
                        }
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
