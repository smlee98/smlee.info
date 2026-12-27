"use client"

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { ArrowLeft, ChevronRight, Maximize2, RotateCcw } from "lucide-react"
import { createPortal } from "react-dom"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { Dashboard } from "./dashboard"
import { hasInputs } from "./model"
import {
  screens,
  useStudio,
  type Screen,
  type Simulate,
  type Studio,
} from "./use-studio"

// Keep the workspace and its pending requests mounted when only the screen changes.
const ProjectReport = lazy(() =>
  import("../scenarios/dashboard").then((m) => ({ default: m.ProjectReport }))
)
const Assistant = lazy(() =>
  import("./assistant").then((m) => ({ default: m.Assistant }))
)
const Board = lazy(() => import("./board").then((m) => ({ default: m.Board })))

function Reset({ studio }: { studio: Studio }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          className="showcase-reset"
          title="예제 초기화"
          disabled={studio.running}
        >
          <RotateCcw aria-hidden size={16} />
          <span className="max-sm:sr-only">예제 초기화</span>
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>시연을 처음부터 시작할까요?</AlertDialogTitle>
        <AlertDialogDescription className="break-keep">
          {hasInputs(studio.state) &&
            "아직 저장하지 않은 입력이 있어요. 계속 작업하려면 취소해 주세요. "}
          세 화면의 조회 조건, 작업 변경, 초안과 실행 기록을 함께 지워요. 실제
          서비스에는 영향을 주지 않아요.
        </AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction onClick={studio.reset}>
            시연 초기화
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function Toolbar({ studio, shrink }: { studio: Studio; shrink?: () => void }) {
  // Radix retains a closing listbox for the exit animation. An Escape after
  // selecting an option belongs to the surrounding dialog, not that listbox.
  function exitList(event: KeyboardEvent) {
    if (
      !shrink ||
      event.isComposing ||
      event.repeat ||
      !(event.target instanceof Element) ||
      !event.target.closest('[data-slot="select-content"][data-state="closed"]')
    )
      return
    event.preventDefault()
    shrink()
  }
  const { personal, go, navigate, screen, params, standalone } = studio
  const dashboard = screen === "scenario-dashboard"
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border/65 px-3 py-3 @min-[34rem]/studio:px-5">
      <div className="flex min-w-0 flex-wrap items-center gap-0.5">
        <Select
          value={personal ? "personal" : "studio"}
          onValueChange={(v) => go({ space: v === "studio" ? null : v }, true)}
        >
          <SelectTrigger
            size="sm"
            aria-label="작업실 전환"
            className="gap-1 border-0 bg-transparent px-1.5 text-[13px] text-muted-foreground shadow-none"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" onEscapeKeyDown={exitList}>
            <SelectItem value="studio">작업실</SelectItem>
            <SelectItem value="personal">개인 작업실</SelectItem>
          </SelectContent>
        </Select>
        {!personal && (
          <>
            <ChevronRight
              className="size-3.5 shrink-0 text-muted-foreground/80"
              aria-hidden
            />
            {dashboard ? (
              <Select
                value={params.project ?? "signup"}
                onValueChange={(v) =>
                  go({ project: v === "signup" ? null : v })
                }
              >
                <SelectTrigger
                  size="sm"
                  aria-label="프로젝트"
                  className="gap-1 border-0 bg-transparent px-1.5 font-semibold shadow-none"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" onEscapeKeyDown={exitList}>
                  <SelectItem value="signup">회원가입 안내</SelectItem>
                  <SelectItem value="system">디자인 시스템</SelectItem>
                  <SelectItem value="blog">팀 블로그</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <span className="ps-1.5 text-sm font-semibold">
                {standalone ? "개별 예제" : "회원가입 안내"}
              </span>
            )}
          </>
        )}
      </div>
      {!personal && !standalone && (
        <nav
          aria-label="프로젝트 화면"
          className="flex items-center gap-0.5 rounded-xl bg-muted/65 p-1 @max-[32rem]/studio:w-full"
        >
          {(Object.keys(screens) as Screen[]).map((key) => (
            <button
              type="button"
              key={key}
              aria-current={key === screen ? "page" : undefined}
              className="min-h-8 min-w-14 flex-1 rounded-[9px] px-3 text-[13px] font-medium text-muted-foreground transition-[background-color,color,box-shadow] duration-(--ui-enter) hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:shadow-xs motion-reduce:transition-none"
              onClick={() => {
                if (key !== screen) navigate(key)
              }}
            >
              {screens[key]}
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}

function Workspace({
  shrink,
  studio,
  example,
}: {
  studio: Studio
  shrink?: () => void
  example: ReactNode
}) {
  const { screen, invalid, personal, params, standalone, go } = studio
  const dashboard = screen === "scenario-dashboard"
  const toggle = () =>
    go({
      project: standalone ? null : dashboard ? "system" : "sample",
      item: null,
    })
  return (
    <section
      data-ui-demo={screen}
      data-detail="true"
      data-template={screen}
      aria-label="미리보기"
      className="@container/studio min-w-0 text-sm tracking-[-.02em] text-foreground"
    >
      {studio.notice && (
        <p role="status" className="mb-3 text-[13px] text-muted-foreground">
          {studio.notice}
        </p>
      )}
      <div className="min-w-0 rounded-(--ui-radius-surface) border border-border/75 bg-card shadow-(--ui-shadow-card)">
        {!invalid && <Toolbar studio={studio} shrink={shrink} />}
        {invalid || personal ? (
          <div className="grid min-h-60 content-center justify-items-center gap-3 px-4 py-10">
            <p role="status" className="text-center text-sm break-keep">
              {invalid
                ? "이 주소에 맞는 프로젝트나 작업을 찾지 못했어요."
                : "개인 작업실에는 아직 프로젝트가 없어요."}
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={invalid ? studio.recover : () => go({ space: null })}
            >
              작업실로 돌아가기
            </Button>
          </div>
        ) : standalone ? (
          <div className="grid min-w-0 justify-items-center p-3 @min-[34rem]/studio:p-6">
            <Suspense fallback={<p role="status">예제를 불러오고 있어요.</p>}>
              {dashboard ? (
                <ProjectReport
                  key={params.project}
                  index={params.project === "blog" ? 1 : 0}
                />
              ) : (
                example
              )}
            </Suspense>
          </div>
        ) : dashboard ? (
          <Dashboard studio={studio} />
        ) : (
          <Suspense
            key={screen}
            fallback={
              <p
                className="grid min-h-80 place-items-center text-sm text-muted-foreground"
                role="status"
              >
                화면을 불러오고 있어요.
              </p>
            }
          >
            {screen === "kanban" ? (
              <Board studio={studio} />
            ) : (
              <Assistant studio={studio} />
            )}
          </Suspense>
        )}
      </div>
      {!personal && !invalid && (
        <footer className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2 text-xs text-muted-foreground">
          <span>
            {standalone
              ? "다른 화면과 연결되지 않은 예제예요."
              : "이 탭에만 남는 시연용 데이터예요."}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-me-2 px-2 text-xs"
            onClick={toggle}
          >
            {standalone ? "연결된 화면 보기" : "개별 예제"}
            <ChevronRight aria-hidden className="size-3.5!" />
          </Button>
        </footer>
      )}
    </section>
  )
}

export default function TemplateStudio({
  screen,
  title,
  appearance,
  example,
  accent,
  reduce,
  execute,
}: {
  screen: Screen
  title: string
  appearance: ReactNode
  example: ReactNode
  accent: string
  reduce: boolean
  execute?: Simulate
}) {
  const studio = useStudio(screen, execute)
  const [expanded, expand] = useState(false)
  useEffect(() => {
    if (document.activeElement === document.body && !location.hash)
      document
        .getElementById("component-heading")
        ?.focus({ preventScroll: true })
  }, [])
  const stage = useRef<HTMLDivElement>(null)
  // A stable portal keeps the same mounted editor, selection and standalone example
  // when its host moves between the page and the enlarged dialog.
  const [host] = useState(() => document.createElement("div"))
  function resize(open: boolean) {
    if (open && stage.current)
      stage.current.style.minHeight = stage.current.offsetHeight + "px"
    else {
      stage.current?.append(host)
      stage.current?.style.removeProperty("min-height")
    }
    expand(open)
  }
  const dock = useCallback(
    (node: HTMLDivElement | null) => {
      stage.current = node
      if (node) node.append(host)
    },
    [host]
  )
  const enlarge = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) node.append(host)
    },
    [host]
  )
  return (
    <article className="showcase-doc">
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <button
          type="button"
          className="showcase-doc-back"
          onClick={studio.back}
        >
          <ArrowLeft size={16} aria-hidden />
          목록으로
        </button>
        {appearance}
      </div>
      <header className="showcase-doc-heading flex items-center justify-between gap-1">
        <h1
          id="component-heading"
          tabIndex={-1}
          className="showcase-doc-title min-w-0 wrap-anywhere break-keep outline-none"
        >
          {title}
        </h1>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-3">
          <Reset studio={studio} />
          <span role="status" className="sr-only">
            {studio.revision > 0 && (
              <span key={studio.revision}>세 화면을 초기화했어요.</span>
            )}
          </span>
          <Dialog open={expanded} onOpenChange={resize}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="secondary"
                aria-label="크게 보기"
                className="max-[440px]:size-9 max-[440px]:p-0"
              >
                <Maximize2 className="size-3.5" aria-hidden />
                <span className="max-[440px]:sr-only">크게 보기</span>
              </Button>
            </DialogTrigger>
            <DialogContent
              onInteractOutside={(e) => {
                // Controls and their floating layers live in sibling React portals.
                if (
                  e.target instanceof Element &&
                  (host.contains(e.target) ||
                    e.target.closest(
                      "[data-ui-floating],[data-ui-sheet-panel]"
                    ))
                )
                  e.preventDefault()
              }}
              aria-describedby={undefined}
              className="h-[min(94dvh,60rem)] max-h-[96dvh] w-[96vw] max-w-none auto-rows-min content-start gap-3 overflow-x-hidden p-3 sm:max-w-7xl sm:p-6"
            >
              <DialogTitle className="pe-8">{title}</DialogTitle>
              <div
                data-ui-theme="studio"
                ref={enlarge}
                data-studio-accent={accent}
                data-ui-motion={reduce ? "reduce" : "auto"}
                className="min-w-0"
              />
            </DialogContent>
          </Dialog>
        </div>
      </header>
      <div ref={dock} />
      {createPortal(
        <Workspace
          key={studio.revision}
          studio={studio}
          example={example}
          shrink={expanded ? () => resize(false) : undefined}
        />,
        host
      )}
    </article>
  )
}
