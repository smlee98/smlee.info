"use client"

import { Fragment, useId, useRef, useState, type FormEvent } from "react"
import {
  ChevronRight,
  Ellipsis,
  FileText,
  Folder,
  FolderOpen,
  Pencil,
} from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { FileTree, type FileNode } from "@/components/ui/interactive-display"

const initial: FileNode[] = [
  {
    id: "shared",
    name: "공유 문서",
    children: [
      { id: "guide", name: "작업실 가이드.md" },
      { id: "rules", name: "팀 규칙.md" },
    ],
  },
  {
    id: "releases",
    name: "배포",
    children: [
      { id: "log", name: "12월 배포 메모.md" },
      {
        id: "review",
        name: "검토",
        children: [{ id: "qa", name: "검수 결과.md" }],
      },
    ],
  },
  { id: "meeting", name: "회의 기록.md" },
]
function locate(
  nodes: FileNode[],
  id: string,
  path: FileNode[] = []
): FileNode[] {
  for (const node of nodes) {
    if (node.id === id) return [...path, node]
    if (node.children) {
      const match = locate(node.children, id, [...path, node])
      if (match.length) return match
    }
  }
  return []
}
function renameNode(nodes: FileNode[], id: string, name: string): FileNode[] {
  return nodes.map((node) =>
    node.id === id
      ? { ...node, name }
      : node.children
        ? { ...node, children: renameNode(node.children, id, name) }
        : node
  )
}
export default function Example({
  initialNodes = initial,
  onRename,
}: {
  initialNodes?: FileNode[]
  onRename?: (item: { id: string; name: string }) => void | Promise<void>
} = {}) {
  const id = useId()
  const [nodes, setNodes] = useState(initialNodes)
  const [folder, setFolder] = useState("")
  const [value, select] = useState("")
  const [target, setTarget] = useState<FileNode>()
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const { pending, run } = useSingleRequest()
  const [expanded, setExpanded] = useState(new Set<string>())
  const closeTarget = useRef<string>(undefined)
  const menuRefs = useRef(new Map<string, HTMLButtonElement>())
  const heading = useRef<HTMLHeadingElement>(null)
  const path = locate(nodes, folder)
  const children = path.at(-1)?.children ?? nodes
  const selectedFile = children.find((item) => item.id === value)
  function startRename(item: FileNode) {
    closeTarget.current = item.id
    setTarget(item)
    setName(item.name)
    setError("")
  }
  function navigate(next: string) {
    const location = locate(nodes, next)
    const row = location.at(-1)
    setFolder(row?.children ? row.id : (location.at(-2)?.id ?? ""))
    select(row?.children ? "" : (row?.id ?? ""))
    setExpanded(
      (previous) =>
        new Set([
          ...previous,
          ...location.filter((node) => node.children).map((node) => node.id),
        ])
    )
  }
  async function rename(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!target || pending) return
    const next = name.trim()
    const parent = locate(nodes, target.id).at(-2)
    const siblings = parent?.children ?? nodes
    const input = e.currentTarget.elements.namedItem(
      "name"
    ) as HTMLInputElement | null
    if (!next || next === "." || next === ".." || /[/\\]/.test(next)) {
      setError("슬래시 없이 이름을 입력해 주세요.")
      input?.focus()
      return
    }
    if (
      siblings.some(
        (n) => n.id !== target.id && n.name.toLowerCase() === next.toLowerCase()
      )
    ) {
      setError("이 폴더에 같은 이름이 있어요.")
      input?.focus()
      return
    }
    if (next === target.name) {
      setTarget(undefined)
      return
    }
    setError("")
    const result = await run(() => onRename?.({ id: target.id, name: next }))
    if (!result) return
    if (!result.ok) {
      setError("이름을 바꾸지 못했어요. 다시 시도해 주세요.")
      return
    }
    setNodes(renameNode(nodes, target.id, next))
    setTarget(undefined)
    toast.success("이름을 바꿨어요.")
  }
  return (
    <section
      className="studio-block studio-block-padded grid max-w-[50rem] gap-5 text-sm"
      data-block-preview="file-explorer"
      aria-labelledby={id}
    >
      <header className="flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <FolderOpen aria-hidden size={17} />
        </span>
        <div>
          <p className="text-xs/4 text-muted-foreground">Studio · 자료</p>
          <h3
            id={id}
            ref={heading}
            tabIndex={-1}
            className="text-base/5 font-semibold tracking-tight"
          >
            자료 탐색기
          </h3>
        </div>
      </header>
      <div className="grid min-w-0 gap-4 @min-[37rem]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="hidden @min-[37rem]:block">
          <FileTree
            nodes={nodes}
            expanded={expanded}
            onExpandedChange={setExpanded}
            value={value || folder}
            onValueChange={navigate}
          />
        </div>
        <div className="grid min-w-0 content-start overflow-hidden rounded-2xl border border-border/70">
          <Breadcrumb
            aria-label="자료 경로"
            className="border-b border-border/65 bg-muted/45 px-3 py-3"
          >
            <BreadcrumbList className="min-w-0 gap-1.5 text-xs">
              <BreadcrumbItem>
                {folder ? (
                  <BreadcrumbLink asChild>
                    <button
                      type="button"
                      onClick={() => navigate("")}
                      className="rounded focus-visible:outline-ring"
                    >
                      자료
                    </button>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>자료</BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {path.map((node, i) => (
                <Fragment key={node.id}>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem className="min-w-0">
                    {i === path.length - 1 ? (
                      <>
                        <BreadcrumbPage className="truncate font-medium">
                          {node.name}
                        </BreadcrumbPage>
                        <Button
                          size="icon-sm"
                          type="button"
                          variant="ghost"
                          aria-label={node.name + " 폴더 이름 바꾸기"}
                          ref={(el) => {
                            if (el) menuRefs.current.set(node.id, el)
                            else menuRefs.current.delete(node.id)
                          }}
                          onClick={() => startRename(node)}
                        >
                          <Pencil aria-hidden className="size-3.5" />
                        </Button>
                      </>
                    ) : (
                      <BreadcrumbLink asChild>
                        <button
                          type="button"
                          onClick={() => navigate(node.id)}
                          className="truncate rounded focus-visible:outline-ring"
                        >
                          {node.name}
                        </button>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
          {children.length ? (
            <ul
              className="divide-y divide-border/65"
              aria-label="폴더 안의 자료"
            >
              {children.map((item) => {
                const Icon = item.children ? Folder : FileText
                return (
                  <li
                    key={item.id}
                    className="group flex min-w-0 items-center gap-1 px-2.5 py-1.5"
                  >
                    <Button
                      variant={value === item.id ? "secondary" : "ghost"}
                      type="button"
                      className="min-w-0 flex-1 justify-start px-2 [&>span]:w-full"
                      aria-pressed={
                        item.children ? undefined : value === item.id
                      }
                      onClick={() => navigate(item.id)}
                    >
                      <Icon
                        aria-hidden
                        className={
                          item.children
                            ? "text-(--ui-secondary-fg,var(--foreground))"
                            : "text-muted-foreground"
                        }
                      />
                      <span className="min-w-0 flex-1 truncate text-start">
                        {item.name}
                      </span>
                      {item.children && (
                        <ChevronRight
                          aria-hidden
                          className="size-3.5 text-muted-foreground"
                        />
                      )}
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={item.name + " 작업"}
                          ref={(el) => {
                            if (el) menuRefs.current.set(item.id, el)
                            else menuRefs.current.delete(item.id)
                          }}
                        >
                          <Ellipsis aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        onCloseAutoFocus={(e) => {
                          if (closeTarget.current === item.id)
                            e.preventDefault()
                        }}
                      >
                        <DropdownMenuItem onSelect={() => startRename(item)}>
                          <Pencil aria-hidden />
                          이름 바꾸기
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="px-3 py-8 text-center text-muted-foreground">
              폴더가 비어 있어요.
            </p>
          )}
        </div>
      </div>
      <p role="status" className="text-xs break-keep text-muted-foreground">
        {selectedFile
          ? "선택한 파일 · " + selectedFile.name
          : "자료 " + children.length + "개"}
      </p>
      <Dialog
        open={!!target}
        onOpenChange={(open) => {
          if (!open && !pending) setTarget(undefined)
        }}
      >
        <DialogContent
          onEscapeKeyDown={(e) => {
            if (pending) e.preventDefault()
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            const key = closeTarget.current
            closeTarget.current = undefined
            requestAnimationFrame(() => {
              const trigger = key ? menuRefs.current.get(key) : undefined
              ;(trigger ?? heading.current)?.focus()
            })
          }}
        >
          <DialogTitle>이름 바꾸기</DialogTitle>
          <DialogDescription>
            같은 폴더 안에서는 이름이 달라야 해요.
          </DialogDescription>
          <form noValidate onSubmit={rename} className="grid gap-3">
            <label className="grid gap-1.5 text-sm font-medium">
              새 이름
              <Input
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError("")
                }}
                maxLength={64}
                readOnly={pending}
                aria-invalid={!!error}
                aria-describedby={error ? id + "-issue" : undefined}
              />
            </label>
            {error && (
              <p
                id={id + "-issue"}
                role="alert"
                className="text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button type="button" variant="ghost" disabled={pending}>
                  취소
                </Button>
              </DialogClose>
              <Button type="submit" loading={pending}>
                이름 저장
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  )
}
