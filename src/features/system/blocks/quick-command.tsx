"use client"

import { useId, useRef, useState } from "react"
import {
  ArrowUpRight,
  Command as CommandIcon,
  FilePlus2,
  FolderOpen,
  LayoutGrid,
  Search,
  UsersRound,
} from "lucide-react"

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
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const commands = [
  {
    value: "overview",
    shortcut: "1",
    label: "대시보드 열기",
    group: "이동",
    hint: "팀 활동을 확인하는 화면이에요.",
    Icon: LayoutGrid,
  },
  {
    value: "project",
    shortcut: "2",
    label: "프로젝트 열기",
    group: "이동",
    hint: "진행 중인 프로젝트를 확인하는 화면이에요.",
    Icon: FolderOpen,
  },
  {
    value: "draft",
    shortcut: "3",
    label: "새 초안 만들기",
    group: "작업",
    hint: "새 초안을 작성하는 화면이에요.",
    Icon: FilePlus2,
  },
  {
    value: "team",
    shortcut: "4",
    label: "팀 설정 열기",
    group: "작업",
    hint: "팀원과 권한을 관리하는 화면이에요.",
    Icon: UsersRound,
  },
] as const
type CommandValue = (typeof commands)[number]["value"]

export default function Example({
  onRun,
}: { onRun?: (value: CommandValue) => void } = {}) {
  const label = useId()
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<CommandValue>()
  const ran = useRef(false)
  function show(next: boolean) {
    if (next) ran.current = false
    setOpen(next)
  }
  function run(value: CommandValue) {
    if (ran.current) return
    ran.current = true
    setSelected(value)
    setOpen(false)
    onRun?.(value)
  }
  const current = commands.find((row) => row.value === selected)
  return (
    <section
      data-block-preview="quick-command"
      aria-labelledby={label}
      className="studio-block studio-block-padded max-w-[26rem]"
      onKeyDown={(e) => {
        if (
          e.defaultPrevented ||
          e.repeat ||
          e.shiftKey ||
          e.keyCode === 229 ||
          open ||
          !e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.nativeEvent.isComposing ||
          e.key.toLowerCase() !== "k"
        )
          return
        if (
          e.target instanceof HTMLElement &&
          !e.currentTarget.contains(e.target)
        )
          return
        e.preventDefault()
        show(true)
      }}
    >
      <div className="studio-block-icon grid">
        <CommandIcon aria-hidden size={19} />
      </div>
      <h3
        id={label}
        className="mt-4 text-xl/7 font-semibold tracking-tight break-keep"
      >
        빠른 명령
      </h3>
      <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
        페이지를 찾거나 바로 작업을 시작하세요.
      </p>
      <Dialog open={open} onOpenChange={show}>
        <DialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            aria-label="명령 찾기"
            aria-keyshortcuts="Alt+K"
            className="mt-5 w-full justify-between border-border bg-muted/30 px-3"
          >
            <span className="flex items-center gap-2">
              <Search aria-hidden />
              명령 찾기
            </span>
            <KbdGroup className="hidden pointer-fine:inline-flex">
              <Kbd>Alt</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </Button>
        </DialogTrigger>
        <DialogContent className="gap-3 p-4">
          <DialogTitle className="pe-7">빠른 명령</DialogTitle>
          <DialogDescription className="sr-only">
            검색하거나 방향키로 이동하세요.
          </DialogDescription>
          <Command
            label="명령 검색"
            className="rounded-xl border border-border/65"
            onKeyDownCapture={(e) => {
              if (
                e.nativeEvent.isComposing ||
                e.keyCode === 229 ||
                (e.repeat && e.key === "Enter")
              ) {
                e.stopPropagation()
                return
              }
              if (
                !e.altKey ||
                e.metaKey ||
                e.ctrlKey ||
                e.shiftKey ||
                !/^[1-4]$/.test(e.key)
              )
                return
              const option = e.currentTarget.querySelector<HTMLElement>(
                '[data-shortcut="' + e.key + '"]'
              )
              if (!option?.getClientRects().length) return
              e.preventDefault()
              if (!e.repeat) option.click()
            }}
          >
            <CommandInput placeholder="명령 또는 페이지 이름" />
            <CommandList>
              <CommandEmpty>일치하는 명령이 없어요.</CommandEmpty>
              {["이동", "작업"].map((group) => (
                <CommandGroup key={group} heading={group}>
                  {commands
                    .filter((row) => row.group === group)
                    .map(({ value, label, Icon, shortcut }) => (
                      <CommandItem
                        key={value}
                        value={label}
                        data-shortcut={shortcut}
                        aria-keyshortcuts={"Alt+" + shortcut}
                        onSelect={() => run(value)}
                      >
                        <Icon aria-hidden />
                        <span className="min-w-0 break-keep">{label}</span>
                        <CommandShortcut
                          aria-hidden
                          className="ms-auto inline-flex shrink-0 gap-1 tracking-normal"
                        >
                          <Kbd>Alt</Kbd>
                          <Kbd>{shortcut}</Kbd>
                        </CommandShortcut>
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
      <div
        role="status"
        className="mt-3 flex min-h-13 items-center gap-2.5 rounded-2xl bg-muted/45 px-3 py-2.5"
      >
        <ArrowUpRight
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground"
        />
        {current ? (
          <div>
            <p className="text-[13px] font-semibold">{current.label}</p>
            <p className="text-xs/5 break-keep text-muted-foreground">
              {current.hint}
            </p>
          </div>
        ) : (
          <p className="text-[13px]/5 break-keep text-muted-foreground">
            ‘열기’로 검색해 이동할 곳을 골라 보세요.
          </p>
        )}
      </div>
    </section>
  )
}
