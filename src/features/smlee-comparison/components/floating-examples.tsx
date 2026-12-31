"use client"

import { useId, useRef, useState } from "react"
import {
  Archive,
  ArchiveRestore,
  Bell,
  Bookmark,
  ChevronDown,
  Ellipsis,
  FileText,
  Info,
  Pin,
  PinOff,
  Repeat,
  SlidersHorizontal,
  UserRound,
} from "lucide-react"

import { Button, Switch } from "../controls"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "../controls/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../controls/dropdown"
import surface from "../controls/floating.module.css"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../controls/hover-card"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "../controls/popover"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../controls/tooltip"
import styles from "./floating-examples.module.css"
import { Specimen } from "./specimen"

const root = "@/features/smlee-comparison"
function source(name: string, imports: string, body: string) {
  const hooks = ["useState", "useRef", "useId"].filter((hook) =>
    body.includes(hook)
  )
  const stylesheet = body.includes("styles.")
    ? `import styles from "${root}/components/floating-examples.module.css"`
    : ""
  return `"use client"

${hooks.length ? `import { ${hooks.join(", ")} } from "react"` : ""}
import { PreviewSurface } from "${root}/components/specimen"
${stylesheet}
${imports}

export function ${name}() {
${body}
}`
}
const buttonImport = `import { Button } from "${root}/controls"`
const menuImport = `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "${root}/controls/dropdown"`
const contextImport = `import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from "${root}/controls/context-menu"`
const popoverImport = `import { Popover, PopoverTrigger, PopoverContent, PopoverTitle, PopoverDescription } from "${root}/controls/popover"`

function FileMenu({
  compact = false,
  context = false,
}: {
  compact?: boolean
  context?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [archived, setArchived] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const title = context ? "여행 계획.pdf" : "영수증.pdf"
  const items = (
    Item: typeof DropdownMenuItem,
    Separator: typeof DropdownMenuSeparator
  ) => (
    <>
      <Item onSelect={() => setPinned(!pinned)} disabled={archived}>
        {pinned ? (
          <PinOff size={18} aria-hidden />
        ) : (
          <Pin size={18} aria-hidden />
        )}
        {pinned ? "고정 해제" : "상단 고정"}
      </Item>
      <Separator />
      <Item
        onSelect={() => {
          setArchived(!archived)
          setPinned(false)
        }}
      >
        {archived ? (
          <ArchiveRestore size={18} aria-hidden />
        ) : (
          <Archive size={18} aria-hidden />
        )}
        {archived ? "복원" : "보관"}
      </Item>
    </>
  )
  const file = (
    <span className={styles.name}>
      <FileText size={20} aria-hidden />
      <span>{title}</span>
      {pinned && <Pin size={16} aria-label="고정됨" />}
      {archived && <Archive size={16} aria-label="보관됨" />}
    </span>
  )
  const menu = (
    <div className={styles.stack}>
      <div className={styles.file}>
        {context ? (
          <ContextMenu>
            <ContextMenuTrigger className={styles.name}>
              {file}
            </ContextMenuTrigger>
            <ContextMenuContent
              aria-label={title + " 작업"}
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                trigger.current?.focus()
              }}
            >
              {items(ContextMenuItem, ContextMenuSeparator)}
            </ContextMenuContent>
          </ContextMenu>
        ) : (
          file
        )}
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              ref={trigger}
              type="button"
              aria-label={title + " 메뉴"}
              onClick={() => setOpen(!open)}
            >
              <Ellipsis size={20} aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {items(DropdownMenuItem, DropdownMenuSeparator)}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {!compact && (
        <span className={styles.result} role="status">
          {archived ? "보관함" : pinned ? "상단에 고정됨" : "내 파일"}
        </span>
      )}
    </div>
  )
  if (compact) return menu
  const code = source(
    context ? "FileContext" : "FileActions",
    `import { Archive, ArchiveRestore, Ellipsis, FileText, Pin, PinOff } from "lucide-react"
${buttonImport}
${menuImport}
${context ? contextImport : ""}`,
    `  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(${pinned})
  const [archived, setArchived] = useState(${archived})
  const trigger = useRef<HTMLButtonElement>(null)
  const title = "${title}"
  function items(Item: typeof DropdownMenuItem, Separator: typeof DropdownMenuSeparator) {
    return <>
      <Item disabled={archived} onSelect={() => setPinned(!pinned)}>
        {pinned ? <PinOff size={18} aria-hidden /> : <Pin size={18} aria-hidden />}
        {pinned ? "고정 해제" : "상단 고정"}
      </Item>
      <Separator />
      <Item onSelect={() => { setArchived(!archived); setPinned(false) }}>
        {archived ? <ArchiveRestore size={18} aria-hidden /> : <Archive size={18} aria-hidden />}
        {archived ? "복원" : "보관"}
      </Item>
    </>
  }
  const file = <span className={styles.name}>
    <FileText size={20} aria-hidden /><span>{title}</span>
    {pinned && <Pin size={16} aria-label="고정됨" />}
    {archived && <Archive size={16} aria-label="보관됨" />}
  </span>
  return <PreviewSurface>
    <div className={styles.stack}>
      <div className={styles.file}>
        ${
          context
            ? `<ContextMenu>
          <ContextMenuTrigger className={styles.name}>{file}</ContextMenuTrigger>
          <ContextMenuContent aria-label={title + " 작업"}
            onCloseAutoFocus={event => { event.preventDefault(); trigger.current?.focus() }}>
            {items(ContextMenuItem, ContextMenuSeparator)}
          </ContextMenuContent>
        </ContextMenu>`
            : "{file}"
        }
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <Button ref={trigger} type="button" aria-label={title + " 메뉴"} onClick={() => setOpen(!open)}>
              <Ellipsis size={20} aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">{items(DropdownMenuItem, DropdownMenuSeparator)}</DropdownMenuContent>
        </DropdownMenu>
      </div>
      <span className={styles.result} role="status">{archived ? "보관함" : pinned ? "상단에 고정됨" : "내 파일"}</span>
    </div>
  </PreviewSurface>`
  )
  return <Specimen source={code}>{menu}</Specimen>
}

function SortMenu() {
  const [open, setOpen] = useState(false)
  const [sort, setSort] = useState("최신순")
  const options = ["최신순", "이름순", "크기순"]
  const code = source(
    "SortMenu",
    `import { ChevronDown } from "lucide-react"
${buttonImport}
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from "${root}/controls/dropdown"`,
    `  const [open, setOpen] = useState(false)
  const [sort, setSort] = useState("${sort}")
  return <PreviewSurface>
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="weak" size="md" onClick={() => setOpen(!open)}>
          {sort}<ChevronDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort} aria-label="정렬 기준">
          {["최신순", "이름순", "크기순"].map(option =>
            <DropdownMenuRadioItem key={option} value={option}>{option}</DropdownMenuRadioItem>
          )}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  </PreviewSurface>`
  )
  return (
    <Specimen source={code}>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="weak"
            size="md"
            onClick={() => setOpen(!open)}
          >
            {sort}
            <ChevronDown aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup
            value={sort}
            onValueChange={setSort}
            aria-label="정렬 기준"
          >
            {options.map((option) => (
              <DropdownMenuRadioItem key={option} value={option}>
                {option}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Specimen>
  )
}

export function DropdownPreview() {
  return (
    <div className={styles.menuPreview} inert>
      <div className={styles.name}>
        <FileText size={18} />
        영수증.pdf <Ellipsis size={18} />
      </div>
      <div className={surface.menu}>
        <div className={surface.item}>
          <Pin size={18} />
          상단 고정
        </div>
        <div className={surface.item}>
          <Archive size={18} />
          보관
        </div>
      </div>
    </div>
  )
}
export function DropdownExamples() {
  return (
    <>
      <section>
        <h2 id="example">작업 메뉴</h2>
        <p>
          파일 오른쪽 메뉴에서 상단 고정이나 보관을 선택해요. 보관한 파일은 같은
          메뉴에서 복원할 수 있어요.
        </p>
        <FileMenu />
      </section>
      <section>
        <h2 id="usage">정렬 기준</h2>
        <p>선택한 기준은 버튼 이름과 메뉴의 체크 표시로 확인해요.</p>
        <SortMenu />
      </section>
      <section>
        <h2 id="navigation">상황별 메뉴</h2>
        <p>
          파일 이름을 오른쪽 클릭하거나 길게 눌러 보세요. 키보드에서는 더보기
          버튼으로 같은 메뉴를 열어요.
        </p>
        <FileMenu context />
      </section>
    </>
  )
}

function InfoPanel({ compact = false }: { compact?: boolean }) {
  const content = (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" size="md" variant="weak">
          <Info aria-hidden />
          배송 안내
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="배송 안내">
        <PopoverTitle>오늘 출발</PopoverTitle>
        <PopoverDescription>
          오후 2시까지 주문하면 오늘 발송해요. 주말과 공휴일은 다음 영업일에
          보내요.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  )
  if (compact) return content
  return (
    <Specimen
      source={source(
        "DeliveryInfo",
        `import { Info } from "lucide-react"
${buttonImport}
${popoverImport}`,
        `  return <PreviewSurface>
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" size="md" variant="weak"><Info aria-hidden />배송 안내</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="배송 안내">
        <PopoverTitle>오늘 출발</PopoverTitle>
        <PopoverDescription>오후 2시까지 주문하면 오늘 발송해요. 주말과 공휴일은 다음 영업일에 보내요.</PopoverDescription>
      </PopoverContent>
    </Popover>
  </PreviewSurface>`
      )}
    >
      {content}
    </Specimen>
  )
}
function OptionsPanel() {
  const [enabled, setEnabled] = useState(true)
  const id = useId()
  const code = source(
    "NotificationSettings",
    `import { SlidersHorizontal } from "lucide-react"
import { Button, Switch } from "${root}/controls"
import { Popover, PopoverTrigger, PopoverContent, PopoverDescription } from "${root}/controls/popover"`,
    `  const [enabled, setEnabled] = useState(${enabled})
  const id = useId()
  return <PreviewSurface>
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="weak" size="md">
          <SlidersHorizontal aria-hidden />알림 설정
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="알림 설정">
        <div className={styles.selection}>
          <label htmlFor={id}>댓글 알림</label>
          <Switch id={id} direction="1" sample checked={enabled} onCheckedChange={setEnabled} />
        </div>
        <PopoverDescription>{enabled ? "새 댓글이 달리면 알려드려요." : "댓글 알림을 보내지 않아요."}</PopoverDescription>
      </PopoverContent>
    </Popover>
  </PreviewSurface>`
  )
  return (
    <Specimen source={code}>
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="weak" size="md">
            <SlidersHorizontal aria-hidden />
            알림 설정
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label="알림 설정">
          <div className={styles.selection}>
            <label htmlFor={id}>댓글 알림</label>
            <Switch
              id={id}
              direction="1"
              sample
              checked={enabled}
              onCheckedChange={setEnabled}
            />
          </div>
          <PopoverDescription>
            {enabled
              ? "새 댓글이 달리면 알려드려요."
              : "댓글 알림을 보내지 않아요."}
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </Specimen>
  )
}
function ProfilePreview() {
  const [open, setOpen] = useState(false)
  const code = source(
    "ProfilePreview",
    `import { UserRound } from "lucide-react"
${buttonImport}
import { HoverCard, HoverCardContent, HoverCardTrigger } from "${root}/controls/hover-card"
import { PopoverTitle, PopoverDescription } from "${root}/controls/popover"`,
    `  const [open, setOpen] = useState(false)
  return <PreviewSurface>
    <HoverCard open={open} onOpenChange={setOpen}>
      <HoverCardTrigger asChild>
        <Button type="button" variant="weak" size="md" aria-expanded={open} onClick={() => setOpen(true)}>
          <UserRound aria-hidden />윤하늘
        </Button>
      </HoverCardTrigger>
      <HoverCardContent>
        <PopoverTitle>윤하늘</PopoverTitle>
        <PopoverDescription>도시에서 만난 새를 관찰하고 기록해요.</PopoverDescription>
      </HoverCardContent>
    </HoverCard>
  </PreviewSurface>`
  )
  return (
    <Specimen source={code}>
      <HoverCard open={open} onOpenChange={setOpen}>
        <HoverCardTrigger asChild>
          <Button
            type="button"
            variant="weak"
            size="md"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <UserRound aria-hidden />
            윤하늘
          </Button>
        </HoverCardTrigger>
        <HoverCardContent>
          <PopoverTitle>윤하늘</PopoverTitle>
          <PopoverDescription>
            도시에서 만난 새를 관찰하고 기록해요.
          </PopoverDescription>
        </HoverCardContent>
      </HoverCard>
    </Specimen>
  )
}

export function PopoverPreview() {
  return (
    <div className={styles.preview} inert>
      <Button type="button" size="md" variant="weak">
        <Info aria-hidden />
        배송 안내
      </Button>
      <div className={surface.panel}>
        <div className={surface.heading}>오늘 출발</div>
        <div className={surface.description}>
          오후 2시까지 주문하면 오늘 발송해요.
        </div>
      </div>
    </div>
  )
}
export function PopoverExamples() {
  return (
    <>
      <section>
        <h2 id="example">추가 정보</h2>
        <p>배송 안내를 눌러 출발 시간을 확인해요. 바깥을 누르면 닫혀요.</p>
        <InfoPanel />
      </section>
      <section>
        <h2 id="usage">옵션 변경</h2>
        <p>
          팝오버에서 댓글 알림을 바꿔 보세요. 닫았다 다시 열어도 바꾼 값이
          유지돼요.
        </p>
        <OptionsPanel />
      </section>
      <section>
        <h2 id="navigation">미리보기</h2>
        <p>
          이름에 마우스를 올리거나 Tab으로 이동하면 소개가 보여요. 터치
          화면에서는 이름을 눌러요.
        </p>
        <ProfilePreview />
      </section>
    </>
  )
}

const actions = {
  bookmark: {
    icon: Bookmark,
    label: "북마크",
    active: "저장됨",
    inactive: "저장 전",
    side: "top",
  },
  bell: {
    icon: Bell,
    label: "알림",
    active: "알림 켜짐",
    inactive: "알림 꺼짐",
    side: "bottom",
  },
  repeat: {
    icon: Repeat,
    label: "반복 재생",
    active: "반복 재생",
    inactive: "한 번만 재생",
    side: "top",
  },
} as const
function Hint({
  kind,
  compact = false,
}: {
  kind: keyof typeof actions
  compact?: boolean
}) {
  const [active, setActive] = useState(false)
  const { icon: Icon, label, side } = actions[kind]
  const content = (
    <TooltipProvider>
      <div className={styles.row}>
        <Tooltip>
          <TooltipTrigger
            aria-label={label}
            aria-pressed={active}
            onClick={() => setActive(!active)}
          >
            <Icon size={20} aria-hidden />
          </TooltipTrigger>
          <TooltipContent side={side}>{label}</TooltipContent>
        </Tooltip>
        {!compact && (
          <span className={styles.result} role="status">
            {active ? actions[kind].active : actions[kind].inactive}
          </span>
        )}
      </div>
    </TooltipProvider>
  )
  if (compact) return content
  const icon = { bookmark: "Bookmark", bell: "Bell", repeat: "Repeat" }[kind]
  const code = source(
    icon + "Hint",
    `import { ${icon} } from "lucide-react"
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from "${root}/controls/tooltip"`,
    `  const [active, setActive] = useState(${active})
  return <PreviewSurface>
    <TooltipProvider>
      <div className={styles.row}>
        <Tooltip>
          <TooltipTrigger aria-label="${label}" aria-pressed={active}
            onClick={() => setActive(!active)}>
            <${icon} size={20} aria-hidden />
          </TooltipTrigger>
          <TooltipContent side="${side}">${label}</TooltipContent>
        </Tooltip>
        <span className={styles.result} role="status">{active ? "${actions[kind].active}" : "${actions[kind].inactive}"}</span>
      </div>
    </TooltipProvider>
  </PreviewSurface>`
  )
  return <Specimen source={code}>{content}</Specimen>
}

export function TooltipPreview() {
  return (
    <div className={styles.preview} inert>
      <div className={surface.tooltip}>북마크</div>
      <div className={styles.row}>
        <span className={surface.tipTrigger}>
          <Bell size={20} />
        </span>
        <span className={surface.tipTrigger}>
          <Bookmark size={20} />
        </span>
        <span className={surface.tipTrigger}>
          <Repeat size={20} />
        </span>
      </div>
    </div>
  )
}
export function TooltipExamples() {
  return (
    <>
      <section>
        <h2 id="example">아이콘 설명</h2>
        <p>
          아이콘에 마우스를 올리거나 Tab으로 이동해 보세요. 터치 화면에서 길게
          누르면 설명이 보여요.
        </p>
        <Hint kind="bookmark" />
      </section>
      <section>
        <h2 id="usage">표시 위치</h2>
        <p>설명은 아이콘 아래에 열려요. 공간이 부족하면 반대쪽에 표시해요.</p>
        <Hint kind="bell" />
      </section>
    </>
  )
}
